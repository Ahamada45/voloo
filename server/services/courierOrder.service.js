require("module-alias/register");
const mongoose = require("mongoose");
const Order = require("@/models/order.model");
const Shop = require("@/models/shop.model");
const AppError = require("@/utils/app.error");
const { courierParcelDTO } = require("@/utils/serialize");
const { freshCode } = require("@/utils/deliveryCode");
const { DELIVERY_CODE: D } = require("@/constant/delivery");
const { ORDER_STATUS: OS } = require("@/constant/status");
const { MESSAGES } = require("@/constant/message");

const O = MESSAGES.ORDER;
const DAY = 24 * 3600 * 1000;
const RETURN_DAYS = 7;
const ACTIVE = [OS.PREPARING, OS.SHIPPED];

const same = (a, b) => String(a) === String(b);

const isMine = (user, s) =>
    same(s.courier, user._id) && (user.courierOf ?? []).some((id) => same(id, s.shop));

const parcelFilter = (user, extra = {}) => ({
    subOrders: { $elemMatch: { courier: user._id, shop: { $in: user.courierOf ?? [] }, ...extra } },
});

async function pickups(subs) {
    const ids = [...new Set(subs.map((s) => String(s.shop)))];
    const shops = await Shop.find({ _id: { $in: ids } }).select("city address phone").lean();
    return new Map(shops.map((s) => [String(s._id), s]));
}

async function toDTO(order, parcelId) {
    const sub = order.subOrders.find((s) => same(s._id, parcelId));
    const shops = await pickups([sub]);
    return courierParcelDTO(order, sub, shops.get(String(sub.shop)));
}

// ---------- LECTURE ----------
async function listParcels(user, { page, limit, status }) {
    const filter = parcelFilter(user, { status: status ?? { $in: ACTIVE } });
    const [docs, total] = await Promise.all([
        Order.find(filter).sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit).lean(),
        Order.countDocuments(filter),
    ]);

    const pairs = docs.map((o) => [o, o.subOrders.find((s) => isMine(user, s))]).filter(([, s]) => s);
    const shops = await pickups(pairs.map(([, s]) => s));

    return {
        items: pairs.map(([o, s]) => courierParcelDTO(o, s, shops.get(String(s.shop)))),
        page,
        limit,
        total,
        hasMore: page * limit < total,
    };
}

async function getParcel(user, parcelId) {
    if (!mongoose.isValidObjectId(parcelId)) throw new AppError(404, O.PARCEL_NOT_FOUND);

    const order = await Order.findOne(parcelFilter(user, { _id: parcelId })).lean();
    const sub = order?.subOrders.find((s) => same(s._id, parcelId) && isMine(user, s));
    if (!sub) throw new AppError(404, O.PARCEL_NOT_FOUND);

    return toDTO(order, parcelId);
}

// ---------- DÉPART : PREPARING -> SHIPPED (génère le code) ----------
async function startDelivery(user, parcelId) {
    if (!mongoose.isValidObjectId(parcelId)) throw new AppError(404, O.PARCEL_NOT_FOUND);
    const now = new Date();

    const updated = await Order.findOneAndUpdate(
        parcelFilter(user, { _id: parcelId, status: OS.PREPARING }),
        {
            $set: {
                "subOrders.$.status": OS.SHIPPED,
                "subOrders.$.tracking": { carrier: `Livreur ${user.name}`, number: "Livraison locale" },
                "subOrders.$.deliveryCode": freshCode(),
            },
            $push: { "subOrders.$.history": { status: OS.SHIPPED, at: now, note: `courier: ${user.name}` } },
        },
        { returnDocument: "after" }
    ).lean();
    if (!updated) throw new AppError(409, O.BAD_TRANSITION);

    return toDTO(updated, parcelId);
}

// ---------- REMISE : SHIPPED -> DELIVERED (avec le code du client) ----------
async function confirmDelivery(user, parcelId, code) {
    if (!mongoose.isValidObjectId(parcelId)) throw new AppError(404, O.PARCEL_NOT_FOUND);
    const now = new Date();

    const order = await Order.findOne(parcelFilter(user, { _id: parcelId })).lean();
    const sub = order?.subOrders.find((s) => same(s._id, parcelId) && isMine(user, s));
    if (!sub) throw new AppError(404, O.PARCEL_NOT_FOUND);
    if (sub.status !== OS.SHIPPED || !sub.deliveryCode?.value) throw new AppError(409, O.BAD_TRANSITION);
    if (sub.deliveryCode.lockedUntil && sub.deliveryCode.lockedUntil > now) throw new AppError(429, O.CODE_LOCKED);

    // BON CODE : la comparaison se fait dans la requête, donc pas de course entre deux validations
    const updated = await Order.findOneAndUpdate(
        parcelFilter(user, { _id: parcelId, status: OS.SHIPPED, "deliveryCode.value": code }),
        {
            $set: {
                "subOrders.$.status": OS.DELIVERED,
                "subOrders.$.paid": true,
                "subOrders.$.returnUntil": new Date(now.getTime() + RETURN_DAYS * DAY),
                "subOrders.$.deliveryCode": { value: null, attempts: 0, lockedUntil: null },
            },
            $push: { "subOrders.$.history": { status: OS.DELIVERED, at: now, note: `courier: ${user.name}` } },
        },
        { returnDocument: "after" }
    ).lean();
    if (updated) return toDTO(updated, parcelId);

    // MAUVAIS CODE : on compte l'essai, blocage temporaire au dernier
    const after = await Order.findOneAndUpdate(
        { _id: order._id },
        { $inc: { "subOrders.$[s].deliveryCode.attempts": 1 } },
        { arrayFilters: [{ "s._id": sub._id }], returnDocument: "after" }
    ).lean();
    const attempts = after.subOrders.find((s) => same(s._id, parcelId)).deliveryCode.attempts;

    if (attempts >= D.MAX_ATTEMPTS) {
        await Order.updateOne(
            { _id: order._id },
            {
                $set: {
                    "subOrders.$[s].deliveryCode.attempts": 0,
                    "subOrders.$[s].deliveryCode.lockedUntil": new Date(now.getTime() + D.LOCK_MINUTES * 60 * 1000),
                },
            },
            { arrayFilters: [{ "s._id": sub._id }] }
        );
        throw new AppError(429, O.CODE_LOCKED);
    }
    throw new AppError(400, O.CODE_WRONG);
}

module.exports = { listParcels, getParcel, startDelivery, confirmDelivery };