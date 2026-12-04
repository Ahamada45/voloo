require("module-alias/register");
const categoryService = require("@/services/category.service");
const shopService = require("@/services/shop.service");
const productService = require("@/services/product.service");
const authService = require("@/services/auth.service");
const { ROLES } = require("@/constant/roles");
const { MESSAGES } = require("@/constant/message");
const refundService = require("@/services/refund.service");
const adminOrderService = require("@/services/adminOrder.service");

const createCategory = async (req, res) => res.status(201).json({ category: await categoryService.createCategory(req.body) });
const updateCategory = async (req, res) =>
    res.json({ category: await categoryService.updateCategory(req.params.id, req.body) });
const deleteCategory = async (req, res) => {
    await categoryService.deleteCategory(req.params.id);
    res.status(204).end();
};
const listOrders = async (req, res) => res.json(await adminOrderService.listParcels(req.validated));
const listShops = async (req, res) => res.json(await shopService.listShops(req.validated));
const setShopStatus = async (req, res) =>
    res.json({ shop: await shopService.setShopStatus(req.params.id, req.body) });

const listProducts = async (req, res) => res.json(await productService.listAdminProducts(req.validated));
const setProductStatus = async (req, res) =>
    res.json({ product: await productService.setProductStatus(req.params.id, req.body) });


async function createVendor(req, res) {
    const { name, email, phone, password } = req.body;
    const user = await authService.registerUser({ name, email, phone, password, role: ROLES.VENDOR });
    res.status(201).json({ message: MESSAGES.CATALOG.VENDOR_CREATED, user });
};

const listRefunds = async (req, res) => res.json(await refundService.listRefunds(req.validated));
const markRefunded = async (req, res) =>
    res.json({ message: MESSAGES.ORDER.REFUND_DONE, refund: await refundService.markRefunded(req.params.id) });
const listCategories = async (_req, res) => res.json({ categories: await categoryService.listAdminCategories() });

module.exports = {
    createCategory, updateCategory,
    deleteCategory, listShops,
    setShopStatus, listProducts,
    setProductStatus, createVendor,
    listRefunds, markRefunded,
    listOrders, listCategories
};