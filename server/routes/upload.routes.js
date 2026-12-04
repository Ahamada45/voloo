require("module-alias/register");

const router = require("express").Router();
const c = require("@/controllers/upload.controller");
const { protect } = require("@/middleware/auth");
const { validate } = require("@/middleware/validate");
const { writeLimiter } = require("@/middleware/rateLimit");
const { signSchema } = require("@/validators/upload.validator");

// const { protect, restrictTo } = require("@/middleware/auth");
// const { ROLES } = require("@/constant/roles");
// router.use(protect, restrictTo(ROLES.USER, ROLES.VENDOR));

router.post("/sign", protect, writeLimiter, validate(signSchema), c.sign);

module.exports = router;