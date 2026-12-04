require("module-alias/register");

const productService = require("@/services/product.service");
const shopService = require("@/services/shop.service");
const categoryService = require("@/services/category.service");

// async function createCategory(req, res) {
//     const category = await categoryService.createCategory(req.body);
//     res.status(201).json({ category });
// }

async function listProducts(req, res) {
    res.json(await productService.listProducts(req.validated));
}

async function getProduct(req, res) {
    res.json({ product: await productService.getProduct(req.params.id) });
}

async function getShop(req, res) {
    res.json({ shop: await shopService.getShop(req.params.id) });
}

async function listCategories(_req, res) {
    res.json({ categories: await categoryService.listCategories() });
}

module.exports = {
    // createCategory,
    listProducts,
    getProduct,
    getShop,
    listCategories
};