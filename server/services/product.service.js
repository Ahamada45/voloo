require("module-alias/register");
const mongoose = require("mongoose");
const Product = require("@/models/product.model");
const Shop = require("@/models/shop.model");
const Category = require("@/models/category.model");
const AppError = require("@/utils/app.error");
const { productDTO, ownerProductDTO } = require("@/utils/serialize");
const { PRODUCT_STATUS: PS, SHOP_STATUS } = require("@/constant/status");
const { MESSAGES } = require("@/constant/message");
const { CURRENCY_INFO, BASE_CURRENCY } = require("@/constant/currencies");

const C = MESSAGES.CATALOG;

function assertPriceFormat(shop, data) {
    const cur = shop.currency ?? BASE_CURRENCY;
    if (CURRENCY_INFO[cur].decimals > 0) return;
    if ([data.prix, data.prixold].some((p) => p != null && !Number.isInteger(p))) {
        throw new AppError(400, C.PRICE_WHOLE);
    }
};

const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const POPULATE = [
    { path: "shop", select: "name logo country rating zones status owner currency" },
    { path: "category", select: "slug" },
];
const page = (items, p, limit, total) => ({ items, page: p, limit, total, hasMore: p * limit < total });
const loadProduct = (id) => Product.findById(id).populate(POPULATE).lean();

// ---------- PUBLIC ----------
async function listProducts({ page: p, limit, category, shop, search, ids }) {
    const empty = page([], p, limit, 0);

    const activeShops = await Shop.distinct("_id", { status: SHOP_STATUS.ACTIVE });
    const filter = { status: PS.PUBLISHED, shop: { $in: activeShops } };

    if (shop) {
        if (!mongoose.isValidObjectId(shop) || !activeShops.some((id) => String(id) === shop)) return empty;
        filter.shop = shop;
    }

    if (category) {
        const cat = await Category.findOne({ slug: category }).select("_id").lean();
        if (!cat) return empty;
        filter.category = cat._id;
    }

    if (search) filter.name = new RegExp(escapeRegex(search), "i");

    if (ids) {
        const list = ids.split(",").filter((id) => mongoose.isValidObjectId(id)).slice(0, 50);
        if (list.length === 0) return empty;
        filter._id = { $in: list };
    }

    const [docs, total] = await Promise.all([
        Product.find(filter).sort({ createdAt: -1, _id: -1 }).skip((p - 1) * limit).limit(limit).populate(POPULATE).lean(),
        Product.countDocuments(filter),
    ]);
    return page(docs.map(productDTO), p, limit, total);
}

async function getProduct(id) {
    if (!mongoose.isValidObjectId(id)) throw new AppError(404, C.PRODUCT_NOT_FOUND);
    const doc = await Product.findOne({ _id: id, status: PS.PUBLISHED }).populate(POPULATE).lean();
    if (!doc || doc.shop?.status !== SHOP_STATUS.ACTIVE) throw new AppError(404, C.PRODUCT_NOT_FOUND);
    return productDTO(doc);
}

// ---------- VENDEUR ----------
async function myShop(user) {
    const shop = await Shop.findOne({ owner: user._id });
    if (!shop) throw new AppError(400, C.NO_SHOP);
    return shop;
}


async function findMine(user, id) {
    if (!mongoose.isValidObjectId(id)) throw new AppError(404, C.PRODUCT_NOT_FOUND);
    const shop = await Shop.findOne({ owner: user._id }).select("_id");
    const product = shop && (await Product.findOne({ _id: id, shop: shop._id }));
    if (!product || product.status === PS.ARCHIVED) throw new AppError(404, C.PRODUCT_NOT_FOUND);
    return product;
}

async function resolveCategory(slug) {
    const cat = await Category.findOne({ slug }).select("_id");
    if (!cat) throw new AppError(400, C.CATEGORY_NOT_FOUND);
    return cat._id;
}

async function createProduct(user, data) {
    const shop = await myShop(user);
    assertPriceFormat(shop, data);
    const { category, ...fields } = data;
    const product = await Product.create({
        ...fields,
        shop: shop._id,
        category: await resolveCategory(category),
        status: PS.DRAFT,
    });
    return ownerProductDTO(await loadProduct(product._id));
}

async function updateProduct(user, id, data) {
    const shop = await myShop(user);
    assertPriceFormat(shop, data);
    const product = await findMine(user, id);
    const { category, ...fields } = data;
    if (category) product.category = await resolveCategory(category);
    Object.assign(product, fields);
    if (product.status === PS.PUBLISHED) {
        product.status = PS.PENDING;
        product.rejectionReason = null;
    }
    await product.save();
    return ownerProductDTO(await loadProduct(product._id));
}

async function getMyProduct(user, id) {
    const product = await findMine(user, id);
    return ownerProductDTO(await loadProduct(product._id));
}

async function listMyProducts(user, { page: p, limit, status, search }) {
    const shop = await Shop.findOne({ owner: user._id }).select("_id").lean();
    if (!shop) return { ...page([], p, limit, 0), counts: {} };

    const filter = { shop: shop._id, status: status ?? { $ne: PS.ARCHIVED } };
    if (search) filter.name = new RegExp(escapeRegex(search), "i");

    const [docs, total, grouped] = await Promise.all([
        Product.find(filter).sort({ createdAt: -1, _id: -1 }).skip((p - 1) * limit).limit(limit).populate(POPULATE).lean(),
        Product.countDocuments(filter),
        Product.aggregate([{ $match: { shop: shop._id } }, { $group: { _id: "$status", count: { $sum: 1 } } }]),
    ]);

    return {
        ...page(docs.map(ownerProductDTO), p, limit, total),
        counts: Object.fromEntries(grouped.map((g) => [g._id, g.count])),
    };
}

async function submitProduct(user, id) {
    const shop = await myShop(user);
    if (shop.status !== SHOP_STATUS.ACTIVE) throw new AppError(403, C.SHOP_NOT_ACTIVE);

    const ready = shop.zones.length > 0 && shop.zones.some((z) => z.payments?.length > 0);
    if (!ready) throw new AppError(403, C.SHOP_NOT_READY);

    const product = await findMine(user, id);
    if (![PS.DRAFT, PS.REJECTED].includes(product.status)) throw new AppError(409, C.BAD_STATUS);
    if (!product.images.length) throw new AppError(400, C.PRODUCT_INCOMPLETE);

    product.status = PS.PENDING;
    product.rejectionReason = null;
    await product.save();
    return ownerProductDTO(await loadProduct(product._id));
}


async function archiveProduct(user, id) {
    const product = await findMine(user, id);
    product.status = PS.ARCHIVED;
    await product.save();
}

// ---------- ADMIN ----------
async function listAdminProducts({ page: p, limit, status, search }) {
    const filter = { status: status ?? PS.PENDING };
    if (search) filter.name = new RegExp(escapeRegex(search), "i");
    const oldestFirst = filter.status === PS.PENDING;

    const [docs, total, grouped] = await Promise.all([
        Product.find(filter)
            .sort({ createdAt: oldestFirst ? 1 : -1 })
            .skip((p - 1) * limit)
            .limit(limit)
            .populate(POPULATE)
            .lean(),
        Product.countDocuments(filter),
        Product.aggregate([{ $group: { _id: "$status", count: { $sum: 1 } } }]),
    ]);

    return {
        ...page(docs.map(ownerProductDTO), p, limit, total),
        counts: Object.fromEntries(grouped.map((g) => [g._id, g.count])),
    };
}

async function setProductStatus(id, { status, reason }) {
    if (!mongoose.isValidObjectId(id)) throw new AppError(404, C.PRODUCT_NOT_FOUND);
    const product = await Product.findById(id);
    if (!product) throw new AppError(404, C.PRODUCT_NOT_FOUND);
    if (![PS.PENDING, PS.PUBLISHED, PS.REJECTED].includes(product.status)) throw new AppError(409, C.BAD_STATUS);

    product.status = status;
    product.rejectionReason = status === PS.REJECTED ? reason : null;
    await product.save();
    return ownerProductDTO(await loadProduct(product._id));
}

module.exports = {
    listProducts, getProduct,
    createProduct, updateProduct,
    getMyProduct, listMyProducts, submitProduct,
    archiveProduct, listAdminProducts,
    setProductStatus,
};