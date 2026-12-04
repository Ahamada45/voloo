require("module-alias/register");

const router = require("express").Router();
const controller = require("@/controllers/auth.controller");
const { protect } = require("@/middleware/auth");
const { validate } = require("@/middleware/validate");
const { authLimiter } = require("@/middleware/rateLimit");
const { registerSchema, loginSchema } = require("@/validators/auth.validator");

router.post("/register", authLimiter, validate(registerSchema), controller.register);
router.post("/login", authLimiter, validate(loginSchema), controller.login);
router.get("/me", protect, controller.me);

module.exports = router;