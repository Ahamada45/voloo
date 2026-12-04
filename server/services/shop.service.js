require("module-alias/register");
const mongoose = require("mongoose");
const Shop = require("@/models/shop.model");
const Product = require("@/models/product.model");
const AppError = require("@/utils/app.error");
const { shopPageDTO, ownerShopDTO } = require("@/utils/serialize");
const { SHOP_STATUS, PRODUCT_STATUS } = require("@/constant/status");
const { MESSAGES } = require("@/constant/message");
const User = require("@/models/user.model");
const { ROLES } = require("@/constant/roles");
const { PAYMENTS } = require("@/constant/payments");
const { CURRENCY_INFO, BASE_CURRENCY } = require("@/constant/currencies");


const C = MESSAGES.CATALOG;
const escapeRegex = (s) => s.replace(/[.*?^${}()|[\]\\]/g, "\\$&");

function applyPayments(shop) {
    if (!shop.payments?.length) return;
    shop.zones.forEach((z) => {
        const domestic = z.countries.includes(shop.country);
        z.payments = shop.payments.filter((p) => domestic || p !== PAYMENTS.COD);
    });
}

function assertShopSettings(shop) {
    const international = shop.zones.some((z) => !z.countries.includes(shop.country));
    if (shop.payments?.length && international && shop.payments.every((p) => p === PAYMENTS.COD)) {
        throw new AppError(400, C.PAYMENT_ONLINE_REQUIRED);
    }
    if ((CURRENCY_INFO[shop.currency ?? BASE_CURRENCY]?.decimals ?? 2) === 0) {
        const whole = shop.zones.every(
            (z) => Number.isInteger(z.fee) && (z.freeAbove == null || Number.isInteger(z.freeAbove))
        );
        if (!whole) throw new AppError(400, C.PRICE_WHOLE);
    }
}

// ---------- PUBLIC ----------
async function getShop(id) {
    if (!mongoose.isValidObjectId(id)) throw new AppError(404, C.SHOP_NOT_FOUND);
    const [doc, productCount] = await Promise.all([
        Shop.findOne({ _id: id, status: SHOP_STATUS.ACTIVE }).lean(),
        Product.countDocuments({ shop: id, status: PRODUCT_STATUS.PUBLISHED }),
    ]);
    if (!doc) throw new AppError(404, C.SHOP_NOT_FOUND);
    return shopPageDTO(doc, productCount);
}

// ---------- VENDEUR ----------
async function getMyShop(user) {
    const doc = await Shop.findOne({ owner: user._id }).lean();
    return doc ? ownerShopDTO(doc) : null;
}

async function createShop(user, data) {
    if (await Shop.exists({ owner: user._id })) throw new AppError(409, C.SHOP_EXISTS);
    const shop = await Shop.create({ ...data, owner: user._id, status: SHOP_STATUS.PENDING });
    return ownerShopDTO(shop.toObject());
}

async function updateMyShop(user, data) {
    const shop = await Shop.findOne({ owner: user._id });
    if (!shop) throw new AppError(404, C.NO_SHOP);

    const { payments, ...rest } = data;
    Object.assign(shop, rest);
    if (payments) shop.payments = [...new Set(payments)];

    applyPayments(shop);
    assertShopSettings(shop);
    await shop.save();
    return ownerShopDTO(shop.toObject());
}

// ---------- ADMIN ----------
async function setShopStatus(id, { status, reason }) {
    if (!mongoose.isValidObjectId(id)) throw new AppError(404, C.SHOP_NOT_FOUND);

    const keepsReason = [SHOP_STATUS.REJECTED, SHOP_STATUS.SUSPENDED].includes(status);
    const doc = await Shop.findByIdAndUpdate(
        id,
        { $set: { status, statusReason: keepsReason ? reason ?? null : null } },
        { returnDocument: "after" }
    )
        .populate("owner", "name email phone")
        .lean();
    if (!doc) throw new AppError(404, C.SHOP_NOT_FOUND);

    if (status === SHOP_STATUS.ACTIVE && doc.owner?._id) {
        await User.updateOne({ _id: doc.owner._id, role: ROLES.USER }, { $set: { role: ROLES.VENDOR } });
    }
    return ownerShopDTO(doc);
}

// ---------- ADMIN ----------
async function listShops({ page, limit, status, search }) {
    const filter = status ? { status } : {};
    if (search) {
        const re = new RegExp(escapeRegex(search), "i");
        const owners = await User.distinct("_id", { role: ROLES.VENDOR, $or: [{ name: re }, { email: re }] });
        filter.$or = [{ name: re }, { owner: { $in: owners } }];
    }

    const [docs, total, grouped] = await Promise.all([
        Shop.find(filter)
            .sort({ createdAt: -1 })
            .skip((page - 1) * limit)
            .limit(limit)
            .populate("owner", "name email phone")
            .lean(),
        Shop.countDocuments(filter),
        Shop.aggregate([{ $group: { _id: "$status", count: { $sum: 1 } } }]),
    ]);

    const counts = { total: 0, active: 0, pending: 0, suspended: 0, rejected: 0 };
    for (const g of grouped) {
        counts[g._id] = g.count;
        counts.total += g.count;
    }
    return { items: docs.map(ownerShopDTO), page, limit, total, hasMore: page * limit < total, counts };
}

// async function setShopStatus(id, status) {
//     if (!mongoose.isValidObjectId(id)) throw new AppError(404, C.SHOP_NOT_FOUND);
//     const doc = await Shop.findByIdAndUpdate(id, { $set: { status } }, { returnDocument: "after" })
//         .populate("owner", "name email phone")
//         .lean();
//     if (!doc) throw new AppError(404, C.SHOP_NOT_FOUND);
//     return ownerShopDTO(doc);
// }


// ---------- DEMANDE DE BOUTIQUE (client) ----------
async function requestShop(user, data) {
    const existing = await Shop.findOne({ owner: user._id });

    if (existing) {
        if (existing.status !== SHOP_STATUS.REJECTED) throw new AppError(409, C.SHOP_EXISTS);
        Object.assign(existing, data, { status: SHOP_STATUS.PENDING, statusReason: null });
        await existing.save();
        return { shop: ownerShopDTO(existing.toObject()), resubmitted: true };
    }

    const shop = await Shop.create({ ...data, owner: user._id, status: SHOP_STATUS.PENDING });
    return { shop: ownerShopDTO(shop.toObject()), resubmitted: false };
}

module.exports = {
    getShop, getMyShop,
    createShop, updateMyShop,
    listShops, requestShop,
    setShopStatus
}; 