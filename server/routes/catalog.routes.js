require("module-alias/register");

const router = require("express").Router();
const controller = require("@/controllers/catalog.controller");
const { validate } = require("@/middleware/validate");
const { listProductsQuery } = require("@/validators/catalog.validator");

router.get("/categories", controller.listCategories);
router.get("/products", validate(listProductsQuery, "query"), controller.listProducts);
router.get("/products/:id", controller.getProduct);
router.get("/shops/:id", controller.getShop);

module.exports = router;