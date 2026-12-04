require("module-alias/register");
const Order = require("@/models/order.model");
const { cancelSubOrder } = require("@/services/order.service");
const { ORDER_STATUS: OS } = require("@/constant/status");

const EVERY_MS = 5 * 60 * 1000;

async function expireUnpaid() {
    const now = new Date();
    const orders = await Order.find({
        subOrders: { $elemMatch: { status: OS.AWAITING_PAYMENT, expiresAt: { $lt: now } } },
    })
        .select("subOrders")
        .limit(100)
        .lean();

    let count = 0;
    for (const order of orders) {
        for (const sub of order.subOrders) {
            if (sub.status !== OS.AWAITING_PAYMENT || !sub.expiresAt || sub.expiresAt >= now) continue;
            const done = await cancelSubOrder(order._id, sub._id, {
                statuses: [OS.AWAITING_PAYMENT],
                expiredBefore: now,
                reason: "expired",
            });
            if (done) count += 1;
        }
    }
    if (count) console.log(`${count} colis impayé(s) annulé(s), stock remis en vente.`);
}

function start() {
    const run = () => expireUnpaid().catch((err) => console.error("Expiration des commandes :", err.message));
    run();
    setInterval(run, EVERY_MS).unref();
}

module.exports = { start, expireUnpaid };