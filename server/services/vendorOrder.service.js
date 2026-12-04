require("module-alias/register");
const mongoose = require("mongoose");
const Order = require("@/models/order.model");
const Shop = require("@/models/shop.model");
const AppError = require("@/utils/app.error");
const { vendorParcelDTO } = require("@/utils/serialize");
const { cancelSubOrder } = require("@/services/order.service");
const { ORDER_STATUS: OS } = require("@/constant/status");
const { MESSAGES } = require("../constant/message");
const { freshCode } = require("@/utils/deliveryCode");

const O = MESSAGES.ORDER;
const DAY = 24 * 3600 * 1000;
const RETURN_DAYS = 7;

const FROM = {
    [OS.PREPARING]: OS.CONFIRMED,
    [OS.SHIPPED]: OS.PREPARING,
    [OS.DELIVERED]: OS.SHIPPED,
};

const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

async function myShop(user) {
    const shop = await Shop.findOne({ owner: user._id }).select("_id").lean();
    if (!shop) throw new AppError(400, MESSAGES.CATALOG.NO_SHOP);
    return shop;
}

const parcelOf = (order, parcelId) => order.subOrders.find((s) => String(s._id) === String(parcelId));

async function findParcel(user, parcelId) {
    if (!mongoose.isValidObjectId(parcelId)) throw new AppError(404, O.PARCEL_NOT_FOUND);
    const shop = await myShop(user);
    const order = await Order.findOne({ subOrders: { $elemMatch: { _id: parcelId, shop: shop._id } } }).lean();
    if (!order) throw new AppError(404, O.PARCEL_NOT_FOUND);
    return { shop, order };
}

async function listParcels(user, { page, limit, status, search }) {
    const shop = await myShop(user);
    const filter = { subOrders: { $elemMatch: { shop: shop._id, status: status ?? { $ne: OS.AWAITING_PAYMENT } } } };
    if (search) {
        const re = new RegExp(escapeRegex(search), "i");
        filter.$or = [{ number: re }, { "address.name": re }];
    }
    const [docs, total, grouped] = await Promise.all([
        Order.find(filter).sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit).lean(),
        Order.countDocuments(filter),
        Order.aggregate([
            { $match: { "subOrders.shop": shop._id } },
            { $unwind: "$subOrders" },
            { $match: { "subOrders.shop": shop._id } },
            { $group: { _id: "subOrders.status", count: { $sum: 1 } } },
        ]),
    ]);

    return {
        items: docs.map((o) => vendorParcelDTO(o, o.subOrders.find((s) => String(s.shop) === String(shop._id)))),
        page,
        limit,
        total,
        hasMore: page * limit < total,
        counts: Object.fromEntries(grouped.map((g) => [g._id, g.count])),
    };
}

async function getParcel(user, parcelId) {
    const { order } = await findParcel(user, parcelId);
    return vendorParcelDTO(order, parcelOf(order, parcelId));
}

async function advanceParcel(user, parcelId, { status, tracking }) {
    const { shop, order } = await findParcel(user, parcelId);
    const current = parcelOf(order, parcelId);
    const now = new Date();

    // UN COLIS CONFIÉ À UN LIVREUR SE LIVRE UNIQUEMENT AVEC LE CODE DU CLIENT
    if (status === OS.DELIVERED && current.courier) throw new AppError(409, O.USE_CODE);

    const set = { "subOrders.$.status": status };
    if (status === OS.SHIPPED) {
        set["subOrders.$.tracking"] = { carrier: tracking.carrier, number: tracking.number };
        if (current.courier) set["subOrders.$.deliveryCode"] = freshCode();
    }
    if (status === OS.DELIVERED) {
        set["subOrders.$.paid"] = true;
        set["subOrders.$.returnUntil"] = new Date(now.getTime() + RETURN_DAYS * DAY);
    }

    // Si le livreur change entre la lecture et l'écriture, la requête ne trouve rien (409)
    // et on ne se retrouve jamais avec un colis expédié, confié à un livreur, sans code.
    const updated = await Order.findOneAndUpdate(
        {
            subOrders: {
                $elemMatch: { _id: parcelId, shop: shop._id, status: FROM[status], courier: current.courier ?? null },
            },
        },
        { $set: set, $push: { "subOrders.$.history": { status, at: now } } },
        { returnDocument: "after" }
    ).lean();
    if (!updated) throw new AppError(409, O.BAD_TRANSITION);

    return vendorParcelDTO(updated, parcelOf(updated, parcelId));
}

async function cancelParcel(user, parcelId, reason) {
    const { shop, order } = await findParcel(user, parcelId);

    const done = await cancelSubOrder(order._id, parcelId, {
        shopId: shop._id,
        statuses: [OS.CONFIRMED, OS.PREPARING],
        reason: `vendor: ${reason}`,
    });
    if (!done) throw new AppError(409, O.BAD_TRANSITION);

    const fresh = await Order.findById(order._id).lean();
    return vendorParcelDTO(fresh, parcelOf(fresh, parcelId));
}

module.exports = { listParcels, getParcel, advanceParcel, cancelParcel };