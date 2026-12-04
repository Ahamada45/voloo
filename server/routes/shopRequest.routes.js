require("module-alias/register");

const router = require("express").Router();
const c = require("@/controllers/shopRequest.controller");
const { protect, restrictTo } = require("@/middleware/auth");
const { validate } = require("@/middleware/validate");
const { writeLimiter } = require("@/middleware/rateLimit");
const { ROLES } = require("@/constant/roles");
const { shopRequestSchema } = require("@/validators/vendor.validator");

router.use(protect, restrictTo(ROLES.USER, ROLES.VENDOR));

router.get("/", c.getMine);
router.post("/", writeLimiter, validate(shopRequestSchema), c.submit);

module.exports = router;