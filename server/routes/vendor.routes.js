require("module-alias/register");
const router = require("express").Router();
const c = require("@/controllers/vendor.controller");
const { protect, restrictTo } = require("@/middleware/auth");
const { validate } = require("@/middleware/validate");
const { writeLimiter } = require("@/middleware/rateLimit");
const { ROLES } = require("@/constant/roles");
const v = require("@/validators/vendor.validator");
const cv = require("@/validators/courier.validator");

router.use(protect, restrictTo(ROLES.VENDOR));

// ROUTE BOUTIQUE
router.get("/shop", c.getMyShop);
router.post("/shop", writeLimiter, validate(v.createShopSchema), c.createShop);
router.patch("/shop", writeLimiter, validate(v.updateShopSchema), c.updateShop);

// ROUTE PRODUCT 
router.get("/products", validate(v.myProductsQuery, "query"), c.listProducts);
router.post("/products", writeLimiter, validate(v.createProductSchema), c.createProduct);
router.get("/products/:id", c.getProduct);
router.patch("/products/:id", writeLimiter, validate(v.updateProductSchema), c.updateProduct);
router.post("/products/:id/submit", writeLimiter, c.submitProduct);
router.delete("/products/:id", writeLimiter, c.archiveProduct);

// ROUTE
router.get("/parcels", validate(v.parcelsQuery, "query"), c.listParcels);
router.get("/parcels/:id", c.getParcel);
router.patch("/parcels/:id/status", writeLimiter, validate(v.parcelStatusSchema), c.setParcelStatus);
router.post("/parcels/:id/cancel", writeLimiter, validate(v.cancelParcelSchema), c.cancelParcel);

// ROUTE LIVREUR 
router.get("/couriers", c.listCouriers);
router.post("/couriers/invite", writeLimiter, validate(cv.inviteSchema), c.inviteCourier);
router.delete("/couriers/invites/:id", writeLimiter, c.revokeInvite);
router.delete("/couriers/:id", writeLimiter, c.removeCourier);
router.patch("/parcels/:id/courier", writeLimiter, validate(cv.assignCourierSchema), c.assignCourier);

module.exports = router;