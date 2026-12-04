require("module-alias/register");

const { z } = require("zod");
const { MESSAGES } = require("@/constant/message");
const { COUNTRIES } = require("@/constant/countries");

const R = MESSAGES.ERROR.REQUEST;

const itemSchema = z.strictObject({
    productId: z.string(R).regex(/^[a-f\d]{24}$/i, R),
    variantId: z.string(R).trim().min(1, R).max(40, R).optional(),
    quantity: z.number(R).int(R).min(1, R).max(99, R),
});

const quoteSchema = z.strictObject({
    country: z.enum(COUNTRIES, R),
    items: z.array(itemSchema).max(50, R),
});

module.exports = { quoteSchema, itemSchema };