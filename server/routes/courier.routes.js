require("module-alias/register");

const router = require("express").Router();
const c = require("@/controllers/courier.controller");
const { protect, restrictTo } = require("@/middleware/auth");
const { validate } = require("@/middleware/validate");
const { writeLimiter } = require("@/middleware/rateLimit");
const { ROLES } = require("@/constant/roles");
const v = require("@/validators/courier.validator");

router.use(protect);

// INVITATIONS : UN CLIENT (OU UN LIVREUR ACTIVE) 
const canJoin = restrictTo(ROLES.USER, ROLES.DELIVERY);
router.get("/invites", canJoin, c.listInvites);
router.post("/invites/:id/accept", canJoin, writeLimiter, c.acceptInvite);
router.post("/invites/:id/decline", canJoin, writeLimiter, c.declineInvite);

// LIVRAISONS SEULEMENT
router.use(restrictTo(ROLES.DELIVERY));
router.get("/parcels", validate(v.courierParcelsQuery, "query"), c.listParcels);
router.get("/parcels/:id", c.getParcel);
router.patch("/parcels/:id/status", writeLimiter, validate(v.courierStatusSchema), c.setParcelStatus);
router.post("/parcels/:id/confirm", writeLimiter, validate(v.confirmDeliverySchema), c.confirmParcel);

module.exports = router;