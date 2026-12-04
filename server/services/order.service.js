require("module-alias/register");
const mongoose = require("mongoose");
const crypto = require("crypto");
const Order = require("@/models/order.model");
const Address = require("@/models/address.model");
const Product = require("@/models/product.model");
const AppError = require("@/utils/app.error");
const { priceCart } = require("@/services/pricing.service");
const { orderDTO } = require("@/utils/serialize");
const { env } = require("@/config/env");
const { isOnline } = require("@/constant/payments");
const { ORDER_STATUS: OS, PRODUCT_STATUS } = require("@/constant/status");
const { MESSAGES } = require("@/constant/message");
const { qrPayload } = require("@/utils/deliveryCode");
const User = require("@/models/user.model");

const O = MESSAGES.ORDER;
const CANCELLABLE = [OS.AWAITING_PAYMENT, OS.CONFIRMED, OS.PREPARING];
const pad = (n) => String(n).padStart(2, "0");
const page = (items, p, limit, total) => ({ items, page: p, limit, total, hasMore: p * limit < total });

// ---------- STOCK ----------
async function takeStock({ productId, variantId, quantity }) {
    const base = { _id: productId, status: PRODUCT_STATUS.PUBLISHED };
    const res = variantId
        ? await Product.updateOne(
            { ...base, variants: { $elemMatch: { key: variantId, stock: { $gte: quantity } } } },
            { $inc: { "variants.$.stock": -quantity } }
        )
        : await Product.updateOne({ ...base, stock: { $gte: quantity } }, { $inc: { stock: -quantity } });
    return res.modifiedCount === 1;
}

async function giveStock({ productId, variantId, quantity }) {
    if (variantId) {
        await Product.updateOne({ _id: productId, "variants.key": variantId }, { $inc: { "variants.$.stock": quantity } });
    } else {
        await Product.updateOne({ _id: productId }, { $inc: { stock: quantity } });
    }
}

// ---------- CRÉATION ----------
function newNumber() {
    return `VLO${crypto.randomInt(10000, 100000)}`;
}

async function insertOrder(data) {
    for (let i = 0; i < 5; i++) {
        try {
            return await Order.create({ ...data, number: newNumber() });
        } catch (err) {
            if (err.code === 11000 && err.keyPattern?.number) continue;
            throw err;
        }
    }
    throw new Error("Impossible de générer un numéro de commande");
}

async function createOrder(user, { addressId, items, payments }, idempotencyKey = null) {
    if (idempotencyKey) {
        const existing = await Order.findOne({ user: user._id, idempotencyKey }).lean();
        if (existing) return { order: orderDTO(existing), created: false };
    }

    const address = mongoose.isValidObjectId(addressId)
        ? await Address.findOne({ _id: addressId, user: user._id }).lean()
        : null;
    if (!address) throw new AppError(400, MESSAGES.ORDER.NEED_ADDRESS);

    const quote = await priceCart({ country: address.country, items });
    if (!quote.canCheckout) throw new AppError(409, O.STOCK_CHANGED, { quote });

    const methods = quote.groups.map((g) => {
        const method = payments[g.shop.id];
        if (!method) throw new AppError(400, O.CHOOSE_PAYMENT);
        if (!g.payments.includes(method)) throw new AppError(400, O.PAYMENT_INVALID);
        return method;
    });

    const taken = [];
    try {
        for (const g of quote.groups) {
            for (const line of g.lines) {
                if (!(await takeStock(line))) {
                    throw new AppError(409, O.STOCK_CHANGED, { quote: await priceCart({ country: address.country, items }) });
                }
                taken.push(line);
            }
        }

        const now = new Date();
        const subOrders = quote.groups.map((g, i) => {
            const online = isOnline(methods[i]);
            const status = online ? OS.AWAITING_PAYMENT : OS.CONFIRMED;
            return {
                shop: g.shop.id,
                shopName: g.shop.name,
                currency: g.currency,
                items: g.lines.map((l) => ({
                    product: l.productId,
                    variantKey: l.variantId,
                    name: l.name,
                    image: l.image,
                    variant: l.variant ? { color: l.variant.color, hex: l.variant.hex, size: l.variant.size } : undefined,
                    prix: l.prix,
                    quantity: l.quantity,
                })),
                subtotal: g.subtotal,
                shipping: g.shipping,
                total: g.total,
                payment: methods[i],
                status,
                paid: false,
                estimatedDelivery: g.estimatedDelivery,
                expiresAt: online ? new Date(now.getTime() + env.paymentWindowMinutes * 60 * 1000) : null,
                history: [{ status, at: now }],
            };
        });

        const doc = await insertOrder({
            user: user._id,
            idempotencyKey: idempotencyKey ?? undefined,
            address: {
                name: address.name,
                phone: address.phone,
                country: address.country,
                city: address.city,
                street: address.street,
                details: address.details,
            },
            currency: quote.totals.currency,
            total: quote.totals.total,
            subOrders,
        });
        return { order: orderDTO(doc.toObject()), created: true };
    } catch (err) {
        await Promise.all(taken.map(giveStock));

        if (err.code === 11000 && idempotencyKey) {
            const existing = await Order.findOne({ user: user._id, idempotencyKey }).lean();
            if (existing) return { order: orderDTO(existing), created: false };
        }
        throw err;
    }
}

// ---------- LECTURE ----------
async function listOrders(user, { page: p, limit }) {
    const filter = { user: user._id };
    const [docs, total] = await Promise.all([
        Order.find(filter).sort({ createdAt: -1 }).skip((p - 1) * limit).limit(limit).lean(),
        Order.countDocuments(filter),
    ]);
    return page(docs.map(orderDTO), p, limit, total);
}

async function getOrder(user, id) {
    if (!mongoose.isValidObjectId(id)) throw new AppError(404, O.NOT_FOUND);
    const doc = await Order.findOne({ _id: id, user: user._id }).lean();
    if (!doc) throw new AppError(404, O.NOT_FOUND);
    return orderDTO(doc);
}

// ---------- ANNULATION ----------
async function cancelSubOrder(orderId, subId, { userId = null, shopId = null, statuses = CANCELLABLE, expiredBefore = null, reason = "customer" } = {}) {
    const match = { _id: subId, status: { $in: statuses } };
    if (shopId) match.shop = shopId;
    if (expiredBefore) match.expiresAt = { $lt: expiredBefore };

    const filter = { _id: orderId, subOrders: { $elemMatch: match } };
    if (userId) filter.user = userId;

    const before = await Order.findOneAndUpdate(
        filter,
        {
            $set: { "subOrders.$.status": OS.CANCELLED, "subOrders.$.expiresAt": null },
            $push: { "subOrders.$.history": { status: OS.CANCELLED, at: new Date(), note: reason } },
        },
        { returnDocument: "before" }
    ).lean();
    if (!before) return false;

    const sub = before.subOrders.find((s) => String(s._id) === String(subId));
    await Promise.all(sub.items.map((i) => giveStock({ productId: i.product, variantId: i.variantKey, quantity: i.quantity })));

    // DEJA PAYE EN LIGNE : UN REMBOURSEMENT 
    if (sub.paid && isOnline(sub.payment)) {
        await Order.updateOne({ _id: orderId, "subOrders._id": subId }, { $set: { "subOrders.$.refundStatus": "pending" } });
    }
    return true;
}

async function cancelOrder(user, orderId, subOrderId = null) {
    if (!mongoose.isValidObjectId(orderId)) throw new AppError(404, O.NOT_FOUND);
    const order = await Order.findOne({ _id: orderId, user: user._id }).lean();
    if (!order) throw new AppError(404, O.NOT_FOUND);

    const targets = subOrderId ? order.subOrders.filter((s) => String(s._id) === subOrderId) : order.subOrders;
    if (subOrderId && targets.length === 0) throw new AppError(404, O.NOT_FOUND);

    let done = 0;
    for (const s of targets) {
        if (await cancelSubOrder(order._id, s._id, { userId: user._id })) done += 1;
    }
    if (done === 0) throw new AppError(409, O.NOT_CANCELLABLE);

    return orderDTO(await Order.findById(order._id).lean());
}

// ---------- PAIEMENT SIMULÉ ----------
async function payOrderSimulated(user, orderId) {
    if (!mongoose.isValidObjectId(orderId)) throw new AppError(404, O.NOT_FOUND);
    const now = new Date();

    const res = await Order.updateOne(
        { _id: orderId, user: user._id },
        {
            $set: { "subOrders.$[s].status": OS.CONFIRMED, "subOrders.$[s].paid": true, "subOrders.$[s].expiresAt": null },
            $push: { "subOrders.$[s].history": { status: OS.CONFIRMED, at: now, note: "payment_simulated" } },
        },
        { arrayFilters: [{ "s.status": OS.AWAITING_PAYMENT, "s.expiresAt": { $gt: now } }] }
    );
    if (res.modifiedCount === 0) throw new AppError(409, O.NOTHING_TO_PAY);

    return orderDTO(await Order.findById(orderId).lean());
}

// ---------- CODE DE LIVRAISON (ACHETEUR) ----------
async function getDeliveryCode(user, orderId, parcelId) {
    if (!mongoose.isValidObjectId(orderId) || !mongoose.isValidObjectId(parcelId)) throw new AppError(404, O.NOT_FOUND);

    const order = await Order.findOne({ _id: orderId, user: user._id }).lean();
    const sub = order?.subOrders.find((s) => String(s._id) === String(parcelId));
    if (!sub) throw new AppError(404, O.PARCEL_NOT_FOUND);
    if (sub.status !== OS.SHIPPED || !sub.deliveryCode?.value) throw new AppError(409, O.CODE_UNAVAILABLE);

    return { code: sub.deliveryCode.value, qr: qrPayload(sub._id, sub.deliveryCode.value) };
}

// ---------- LIVREUR DU COLIS (ACHETEUR) ----------
async function getParcelCourier(user, orderId, parcelId) {
    if (!mongoose.isValidObjectId(orderId) || !mongoose.isValidObjectId(parcelId)) throw new AppError(404, O.NOT_FOUND);

    const order = await Order.findOne({ _id: orderId, user: user._id }).lean();
    const sub = order?.subOrders.find((s) => String(s._id) === String(parcelId));
    if (!sub) throw new AppError(404, O.PARCEL_NOT_FOUND);
    if (sub.status !== OS.SHIPPED || !sub.courier) throw new AppError(409, O.COURIER_UNAVAILABLE);

    const courier = await User.findById(sub.courier).select("name phone").lean();
    if (!courier) throw new AppError(409, O.COURIER_UNAVAILABLE);

    return { courier: { name: courier.name, phone: courier.phone } };
}


module.exports = {
    createOrder, listOrders,
    getOrder, cancelOrder,
    cancelSubOrder, payOrderSimulated,
    getDeliveryCode, getParcelCourier
};