require("module-alias/register");
const router = require("express").Router();
const c = require("@/controllers/admin.controller");
const { protect, restrictTo } = require("@/middleware/auth");
const { validate } = require("@/middleware/validate");
const { writeLimiter } = require("@/middleware/rateLimit");
const { ROLES } = require("@/constant/roles");
const v = require("@/validators/admin.validator");

router.use(protect, restrictTo(ROLES.ADMIN));

router.post("/categories", writeLimiter, validate(v.createCategorySchema), c.createCategory);
router.patch("/categories/:id", writeLimiter, validate(v.updateCategorySchema), c.updateCategory);
router.delete("/categories/:id", writeLimiter, c.deleteCategory);

router.get("/shops", validate(v.adminListQuery, "query"), c.listShops);
router.patch("/shops/:id/status", writeLimiter, validate(v.shopStatusSchema), c.setShopStatus);

router.get("/products", validate(v.adminListQuery, "query"), c.listProducts);
router.patch("/products/:id/status", writeLimiter, validate(v.productStatusSchema), c.setProductStatus);

router.post("/vendors", writeLimiter, validate(v.createVendorSchema), c.createVendor);

router.get("/refunds", validate(v.adminListQuery, "query"), c.listRefunds);
router.post("/refunds/:id/done", writeLimiter, c.markRefunded);

router.get("/orders", validate(v.adminOrdersQuery, "query"), c.listOrders);
router.get("/categories", c.listCategories);

module.exports = router;