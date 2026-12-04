require("module-alias/register");

const router = require("express").Router();
const c = require("@/controllers/cart.controller");
const { validate } = require("@/middleware/validate");
const { quoteLimiter } = require("@/middleware/rateLimit");
const { quoteSchema } = require("@/validators/cart.validator");

router.post("/quote", quoteLimiter, validate(quoteSchema), c.quote);

module.exports = router;