require("module-alias/register");

const router = require("express").Router();
const c = require("@/controllers/address.controller");
const { protect } = require("@/middleware/auth");
const { validate } = require("@/middleware/validate");
const { writeLimiter } = require("@/middleware/rateLimit");
const v = require("@/validators/address.validator");

router.use(protect);

router.get("/", c.list);
router.post("/", writeLimiter, validate(v.createAddressSchema), c.create);
router.patch("/:id", writeLimiter, validate(v.updateAddressSchema), c.update);
router.patch("/:id/default", writeLimiter, c.setDefault);
router.delete("/:id", writeLimiter, c.remove);

module.exports = router;