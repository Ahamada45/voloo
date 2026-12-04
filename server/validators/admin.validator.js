require("module-alias/register");
const { z } = require("zod");
const { MESSAGES } = require("@/constant/message");
const { PRODUCT_STATUS, SHOP_STATUS, ORDER_STATUS } = require("@/constant/status");
const { normalizePhone } = require("@/utils/phone");

const R = MESSAGES.ERROR.REQUEST;
const notEmpty = (d) => Object.keys(d).length > 0;

const slug = () => z.string(R).trim().toLowerCase().regex(/^[a-z0-9-]{2,40}$/, R);

const createCategorySchema = z.strictObject({
    slug: slug(),
    label: z.string(R).trim().min(2, R).max(40, R),
    icon: z.string(R).trim().min(1, R).max(40, R).optional(),
    order: z.number(R).int(R).min(0, R).max(1000, R).optional(),
});

const updateCategorySchema = z.strictObject({
    slug: slug().optional(),
    label: z.string(R).trim().min(2, R).max(40, R).optional(),
    icon: z.string(R).trim().min(1, R).max(40, R).optional(),
    order: z.number(R).int(R).min(0, R).max(1000, R).optional(),
})
    .refine(notEmpty, R);

const shopStatusSchema = z.strictObject({
    status: z.enum(Object.values(SHOP_STATUS), R),
    reason: z.string(R).trim().max(300, R).optional(),
})
    .refine((d) => d.status !== SHOP_STATUS.REJECTED || !!d.reason, {
        message: MESSAGES.CATALOG.REJECT_REASON,
        path: ["reason"],
    });

const productStatusSchema = z.strictObject({
    status: z.enum([PRODUCT_STATUS.PUBLISHED, PRODUCT_STATUS.REJECTED], R),
    reason: z.string(R).trim().max(300, R).optional(),
})
    .refine((d) => d.status !== PRODUCT_STATUS.REJECTED || !!d.reason, {
        message: MESSAGES.CATALOG.REJECT_REASON,
        path: ["reason"],
    });

const createVendorSchema = z.strictObject({
    name: z.string(R).trim().min(2, R).max(80, R),
    email: z.string(R).trim().email(MESSAGES.AUTH.INVALID_EMAIL).transform((v) => v.toLowerCase()),
    phone: z.string(R).transform((v) => normalizePhone(v)).refine((v) => v !== null, MESSAGES.AUTH.INVALID_PHONE),
    password: z.string(R).min(8, MESSAGES.AUTH.MIN).max(72, MESSAGES.AUTH.MAX),
});

const adminListQuery = z.object({
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(50).default(20),
    status: z.string().trim().max(20).optional(),
    search: z.string().trim().max(60).optional(),
});

const adminOrdersQuery = z.object({
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(50).default(20),
    status: z.enum(Object.values(ORDER_STATUS)).optional(),
    search: z.string().trim().max(30).optional(),
    shop: z.string().regex(/^[a-f\d]{24}$/i).optional(),
});

module.exports = {
    createCategorySchema, updateCategorySchema,
    shopStatusSchema, productStatusSchema,
    createVendorSchema, adminListQuery,
    adminOrdersQuery
};