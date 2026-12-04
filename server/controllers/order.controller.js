require("module-alias/register");

const service = require("@/services/order.service");
const AppError = require("@/utils/app.error");
const { MESSAGES } = require("@/constant/message");

async function create(req, res) {
    const key = req.get("Idempotency-Key");
    if (key && !/^[\w-]{8,80}$/.test(key)) throw new AppError(400, MESSAGES.ERROR.REQUEST);

    const { order, created } = await service.createOrder(req.user, req.body, key ?? null);
    res.status(created ? 201 : 200).json({ message: MESSAGES.ORDER.CREATED, order });
}

const list = async (req, res) => res.json(await service.listOrders(req.user, req.validated));
const get = async (req, res) => res.json({ order: await service.getOrder(req.user, req.params.id) });
const cancel = async (req, res) =>
    res.json({ message: MESSAGES.ORDER.CANCELLED, order: await service.cancelOrder(req.user, req.params.id, req.body.subOrderId) });
const payDev = async (req, res) =>
    res.json({ message: MESSAGES.ORDER.PAID, order: await service.payOrderSimulated(req.user, req.params.id) });

const deliveryCode = async (req, res) => {
    res.set("Cache-Control", "no-store");
    res.json(await service.getDeliveryCode(req.user, req.params.id, req.params.parcelId));
};

const parcelCourier = async (req, res) => {
    res.set("Cache-Control", "no-store");
    res.json(await service.getParcelCourier(req.user, req.params.id, req.params.parcelId));
};

module.exports = { create, list, get, cancel, payDev, deliveryCode, parcelCourier };