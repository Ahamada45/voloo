require("module-alias/register");
const courierService = require("@/services/courier.service");
const courierOrders = require("@/services/courierOrder.service");
const { MESSAGES } = require("@/constant/message");

const listInvites = async (req, res) => res.json({ invites: await courierService.listMyInvites(req.user) });
const acceptInvite = async (req, res) => {
    await courierService.respondToInvite(req.user, req.params.id, true);
    res.json({ message: MESSAGES.COURIER.ACCEPTED });
};
const declineInvite = async (req, res) => {
    await courierService.respondToInvite(req.user, req.params.id, false);
    res.json({ message: MESSAGES.COURIER.DECLINED });
};

const listParcels = async (req, res) => res.json(await courierOrders.listParcels(req.user, req.validated));
const getParcel = async (req, res) => res.json({ parcel: await courierOrders.getParcel(req.user, req.params.id) });

const setParcelStatus = async (req, res) =>
    res.json({
        message: MESSAGES.ORDER.PARCEL_UPDATED,
        parcel: await courierOrders.startDelivery(req.user, req.params.id),
    });

const confirmParcel = async (req, res) =>
    res.json({
        message: MESSAGES.ORDER.DELIVERY_CONFIRMED,
        parcel: await courierOrders.confirmDelivery(req.user, req.params.id, req.body.code),
    });

module.exports = {
    listInvites, acceptInvite,
    declineInvite, listParcels,
    getParcel, setParcelStatus,
    confirmParcel
};