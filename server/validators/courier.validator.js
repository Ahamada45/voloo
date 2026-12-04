require("module-alias/register");
const { z } = require("zod");
const { MESSAGES } = require("@/constant/message");
const { ORDER_STATUS } = require("@/constant/status");
const { normalizePhone } = require("@/utils/phone");

const R = MESSAGES.ERROR.REQUEST;

const inviteSchema = z.strictObject({
    phone: z.string(R).transform((v) => normalizePhone(v)).refine((v) => v !== null, MESSAGES.AUTH.INVALID_PHONE),
});

const assignCourierSchema = z.strictObject({
    courierId: z.string(R).regex(/^[a-f\d]{24}$/i, R).nullable(),
});

const courierParcelsQuery = z.object({
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(50).default(20),
    status: z.enum(Object.values(ORDER_STATUS)).optional(),
});

const courierStatusSchema = z.strictObject({
    status: z.literal(ORDER_STATUS.SHIPPED, R),
});

const confirmDeliverySchema = z.strictObject({
    code: z.string(R).regex(/^\d{6}$/, MESSAGES.ORDER.INVALID_CODE),
});

module.exports = {
    inviteSchema, assignCourierSchema,
    courierParcelsQuery, courierStatusSchema,
    confirmDeliverySchema
};