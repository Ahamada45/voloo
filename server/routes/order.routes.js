require("module-alias/register");

const router = require("express").Router();
const c = require("@/controllers/order.controller");
const { env } = require("@/config/env");
const { protect } = require("@/middleware/auth");
const { validate } = require("@/middleware/validate");
const { writeLimiter } = require("@/middleware/rateLimit");
const v = require("@/validators/order.validator");

router.use(protect);

router.get("/", validate(v.listOrdersQuery, "query"), c.list);
router.post("/", writeLimiter, validate(v.createOrderSchema), c.create);
router.get("/:id", c.get);
router.get("/:id/parcels/:parcelId/delivery-code", c.deliveryCode);
router.post("/:id/cancel", writeLimiter, validate(v.cancelSchema), c.cancel);
router.get("/:id/parcels/:parcelId/courier", c.parcelCourier);

if (!env.isProd) router.post("/:id/pay", writeLimiter, c.payDev);

module.exports = router;