require("module-alias/register");
const { z } = require("zod");
const { MESSAGES } = require("@/constant/message");

const R = MESSAGES.ERROR.REQUEST;

const signSchema = z.strictObject({
    purpose: z.enum(["product", "shop-logo", "shop-cover"], R)
});

module.exports = { signSchema };