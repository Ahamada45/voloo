require("module-alias/register");

const { z } = require("zod");
const { MESSAGES } = require("@/constant/message");
const { PAYMENTS } = require("@/constant/payments");
const { itemSchema } = require("@/validators/cart.validator");

const R = MESSAGES.ERROR.REQUEST;
const objectId = () => z.string(R).regex(/^[a-f\d]{24}$/i, R);

const createOrderSchema = z.strictObject({
    addressId: objectId(),
    items: z.array(itemSchema).min(1, R).max(50, R),
    payments: z.record(objectId(), z.enum(Object.values(PAYMENTS), R)),
});

const cancelSchema = z.strictObject({ subOrderId: objectId().optional() });

const listOrdersQuery = z.object({
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(50).default(20),
});

module.exports = { createOrderSchema, cancelSchema, listOrdersQuery };
