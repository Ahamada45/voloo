require("module-alias/register");
const shopService = require("@/services/shop.service");
const productService = require("@/services/product.service");
const { MESSAGES } = require("@/constant/message");
const vendorOrders = require("@/services/vendorOrder.service");
const courierService = require("@/services/courier.service");

const C = MESSAGES.CATALOG;
const O = MESSAGES.ORDER;

const getMyShop = async (req, res) => res.json({ shop: await shopService.getMyShop(req.user) });
const createShop = async (req, res) =>
    res.status(201).json({ message: C.SHOP_CREATED, shop: await shopService.createShop(req.user, req.body) });
const updateShop = async (req, res) => res.json({ shop: await shopService.updateMyShop(req.user, req.body) });

const listProducts = async (req, res) => res.json(await productService.listMyProducts(req.user, req.validated));
const getProduct = async (req, res) =>
    res.json({ product: await productService.getMyProduct(req.user, req.params.id) });
const createProduct = async (req, res) =>
    res.status(201).json({ message: C.PRODUCT_CREATED, product: await productService.createProduct(req.user, req.body) });
const updateProduct = async (req, res) =>
    res.json({ product: await productService.updateProduct(req.user, req.params.id, req.body) });
const submitProduct = async (req, res) =>
    res.json({ message: C.PRODUCT_SUBMITTED, product: await productService.submitProduct(req.user, req.params.id) });
const archiveProduct = async (req, res) => {
    await productService.archiveProduct(req.user, req.params.id);
    res.status(204).end();
};

const listParcels = async (req, res) =>
    res.json(await vendorOrders.listParcels(req.user, req.validated));
const getParcel = async (req, res) =>
    res.json({ parcel: await vendorOrders.getParcel(req.user, req.params.id) });
const setParcelStatus = async (req, res) =>
    res.json({ message: O.PARCEL_UPDATED, parcel: await vendorOrders.advanceParcel(req.user, req.params.id, req.body) });
const cancelParcel = async (req, res) =>
    res.json({ message: O.PARCEL_CANCELLED, parcel: await vendorOrders.cancelParcel(req.user, req.params.id, req.body.reason) });

const listCouriers = async (req, res) => res.json(await courierService.listCouriers(req.user));
const inviteCourier = async (req, res) =>
    res.status(201).json({ message: MESSAGES.COURIER.INVITED, invite: await courierService.inviteCourier(req.user, req.body) });
const revokeInvite = async (req, res) => {
    await courierService.revokeInvite(req.user, req.params.id);
    res.status(204).end();
};
const removeCourier = async (req, res) => {
    await courierService.removeCourier(req.user, req.params.id);
    res.status(204).end();
};
const assignCourier = async (req, res) =>
    res.json({
        message: MESSAGES.COURIER.ASSIGNED,
        parcel: await courierService.assignCourier(req.user, req.params.id, req.body.courierId),
    });

module.exports = {
    getMyShop, createShop, updateShop,
    listProducts, getProduct, createProduct,
    updateProduct, submitProduct, archiveProduct,
    listParcels, getParcel, assignCourier,
    setParcelStatus, cancelParcel, removeCourier,
    listCouriers, inviteCourier, revokeInvite
};