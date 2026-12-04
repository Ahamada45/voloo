require("module-alias/register");

const { z } = require("zod");
const { MESSAGES } = require("@/constant/message");
const { normalizePhone } = require("@/utils/phone");

const A = MESSAGES.AUTH;

const registerSchema = z
    .object({
        name: z.string(A.CONFIRM).trim().min(2, A.CONFIRM).max(80, A.CONFIRM),
        email: z.string(A.CONFIRM).trim().email(A.INVALID_EMAIL).transform((v) => v.toLowerCase()),
        phone: z
            .string(A.CONFIRM)
            .transform((v) => normalizePhone(v))
            .refine((v) => /^\+\d{8,15}$/.test(v), A.INVALID_PHONE),
        password: z.string(A.CONFIRM).min(8, A.MIN).max(72, A.MAX),
        confirmPassword: z.string(A.CONFIRM),
        acceptTerms: z.boolean(A.CONFIRM).refine((v) => v === true, A.ACCEPT),
    })
    .refine((d) => d.password === d.confirmPassword, { message: A.IDENTIQUE, path: ["confirmPassword"] });

const loginSchema = z.object({
    identifier: z.string(A.CONFIRM).trim().min(1, A.CONFIRM),
    password: z.string(A.CONFIRM).min(1, A.CONFIRM),
});

module.exports = { registerSchema, loginSchema };