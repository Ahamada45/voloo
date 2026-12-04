require("module-alias/register");
const mongoose = require("mongoose");
const Order = require("@/models/order.model");
const AppError = require("@/utils/app.error");
const { MESSAGES } = require("@/constant/message");
const { ORDER_STATUS, REFUND_STATUS } = require("@/constant/status");

const O = MESSAGES.ORDER;

const refundDTO = (o, s) => ({
    id: String(s._id),
    orderId: String(o._id),
    orderNumber: o.number,
    shop: { id: String(s.shop), name: s.shopName },
    amount: s.total,
    currency: o.currency,
    currency: s.currency ?? o.currency,
    payment: s.payment,
    refundStatus: s.refundStatus,
    cancelledAt: [...(s.history ?? [])].reverse().find((h) => h.status === ORDER_STATUS.CANCELLED)?.at ?? null,
});

async function listRefunds({ page, limit }) {
    const filter = { subOrders: { $elemMatch: { refundStatus: REFUND_STATUS.PENDING } } };
    const [docs, total] = await Promise.all([
        Order.find(filter).sort({ updatedAt: 1 }).skip((page - 1) * limit).limit(limit).lean(),
        Order.countDocuments(filter),
    ]);
    const items = docs.flatMap((o) => o.subOrders.filter((s) => s.refundStatus === REFUND_STATUS.PENDING).map((s) => refundDTO(o, s)));
    return { items, page, limit, total, hasMore: page * limit < total };
}

async function markRefunded(parcelId) {
    if (!mongoose.isValidObjectId(parcelId)) throw new AppError(404, O.PARCEL_NOT_FOUND);

    const updated = await Order.findOneAndUpdate(
        { subOrders: { $elemMatch: { _id: parcelId, refundStatus: REFUND_STATUS.PENDING } } },
        { $set: { "subOrders.$.refundStatus": REFUND_STATUS.PENDING.DONE, "subOrders.$.refundedAt": new Date() } },
        { returnDocument: 'before' }
    ).lean();
    if (!updated) throw new AppError(404, O.PARCEL_NOT_FOUND);

    return refundDTO(updated, updated.subOrders.find((s) => String(s._id) === String(parcelId)));
}

module.exports = { listRefunds, markRefunded };