require("module-alias/register");
const mongoose = require("mongoose");
const Order = require("@/models/order.model");
const { vendorParcelDTO } = require("@/utils/serialize");
const { ORDER_STATUS: OS } = require("@/constant/status");

const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const adminParcelDTO = (o) => ({
    ...vendorParcelDTO(o, o.subOrders),
    shop: { id: String(o.subOrders.shop), name: o.subOrders.shopName },
    refundStatus: o.subOrders.refundStatus,
});

async function listParcels({ page, limit, status, search, shop }) {
    const match = {};
    if (shop) match["subOrders.shop"] = new mongoose.Types.ObjectId(shop);
    if (search) {
        const re = new RegExp(escapeRegex(search), "i");
        match.$or = [{ number: re }, { "address.name": re }, { "subOrders.shopName": re }];
    }
    const byStatus = { "subOrders.status": status ?? { $ne: OS.AWAITING_PAYMENT } };

    const [res] = await Order.aggregate([
        { $unwind: "$subOrders" },
        { $match: match },
        {
            $facet: {
                items: [
                    { $match: byStatus },
                    { $sort: { createdAt: -1, _id: -1 } },
                    { $skip: (page - 1) * limit },
                    { $limit: limit },
                ],
                total: [{ $match: byStatus }, { $count: "n" }],
                counts: [{ $group: { _id: "$subOrders.status", count: { $sum: 1 } } }],
            },
        },
    ]);

    const total = res.total[0]?.n ?? 0;
    return {
        items: res.items.map(adminParcelDTO),
        page,
        limit,
        total,
        hasMore: page * limit < total,
        counts: Object.fromEntries(res.counts.map((c) => [c._id, c.count])),
    };
}

module.exports = { listParcels };