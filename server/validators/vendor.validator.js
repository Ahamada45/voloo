require("module-alias/register");
const { z } = require("zod");
const { MESSAGES } = require("@/constant/message");
const { PAYMENTS } = require("@/constant/payments");
const { PRODUCT_STATUS, ORDER_STATUS } = require("@/constant/status");
const { COUNTRIES } = require("@/constant/countries");
const { CURRENCIES } = require("@/constant/currencies");
const { SHOP_TYPES } = require("@/constant/shopTypes");
const { normalizePhone } = require("@/utils/phone");
const { env } = require("@/config/env");

const R = MESSAGES.ERROR.REQUEST;
const C = MESSAGES.CATALOG;

const money = () => z.number(R).positive(R).max(10_000_000, R).transform((v) => Math.round(v * 100) / 100);
const stockNum = () => z.number(R).int(R).min(0, R).max(100000, R);
const httpsUrl = () => z.string(R).trim().url(R).refine((u) => u.startsWith("https://"), C.IMAGE_HTTPS);
const shopPhone = () => z.string(R).transform((v) => normalizePhone(v)).refine((v) => v !== null, MESSAGES.AUTH.INVALID_PHONE);
const notEmpty = (d) => Object.keys(d).length > 0;
const noOverlap = (zones) => {
    const all = zones.flatMap((z) => z.countries);
    return new Set(all).size === all.length;
};

const imageUrl = () =>
    httpsUrl().refine(
        (u) => !env.cloudinary.cloudName || u.startsWith(`https://res.cloudinary.com/${env.cloudinary.cloudName}/`),
        C.IMAGE_HOST
    );

// ---------- PRODUITS ----------
const variantSchema = z.strictObject({
    key: z.string(R).trim().regex(/^[a-z0-9-]{1,40}$/i, R),
    color: z
        .strictObject({
            label: z.string(R).trim().min(1, R).max(30, R),
            hex: z.string(R).regex(/^#[0-9a-fA-F]{6}$/, R),
            image: httpsUrl().optional(),
        })
        .optional(),
    size: z.string(R).trim().min(1, R).max(20, R).optional(),
    stock: stockNum(),
})
    .refine((v) => v.color || v.size, R);

const priceOk = (d) => d.prixold == null || d.prix == null || d.prixold > d.prix;

const createProductSchema = z.strictObject({
    category: z.string(R).trim().toLowerCase().min(1, R).max(40, R),
    name: z.string(R).trim().min(2, R).max(200, R),
    prix: money(),
    description: z.string(R).trim().max(5000, R).optional(),
    prixold: money().nullable().optional(),
    images: z.array(httpsUrl()).max(10, R).optional(),
    stock: stockNum().optional(),
    variants: z.array(variantSchema).max(100, R).optional(),
})
    .refine(priceOk, { message: C.PRICE_OLD, path: ["prixold"] });

const updateProductSchema = z.strictObject({
    category: z.string(R).trim().toLowerCase().min(1, R).max(40, R).optional(),
    name: z.string(R).trim().min(2, R).max(200, R).optional(),
    prix: money().optional(),
    description: z.string(R).trim().max(5000, R).optional(),
    prixold: money().nullable().optional(),
    images: z.array(httpsUrl()).max(10, R).optional(),
    stock: stockNum().optional(),
    variants: z.array(variantSchema).max(100, R).optional(),
})
    .refine(notEmpty, R)
    .refine(priceOk, { message: C.PRICE_OLD, path: ["prixold"] });

const myProductsQuery = z.object({
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(50).default(20),
    status: z.enum(Object.values(PRODUCT_STATUS)).optional(),
    search: z.string().trim().max(60).optional(),
});

// ---------- BOUTIQUE ----------
const day = () => z.number(R).int(R).min(0, R).max(90, R);

const zoneSchema = z.strictObject({
    countries: z.array(z.enum(COUNTRIES, R)).min(1, R),
    fee: z.number(R).min(0, R).max(100000, R),
    freeAbove: z.number(R).min(0, R).nullable().optional(),
    days: z.tuple([day(), day()]).refine(([a, b]) => a <= b, R),
    payments: z.array(z.enum(Object.values(PAYMENTS), R)).min(1, R).optional(),
});

const createShopSchema = z.strictObject({
    name: z.string(R).trim().min(2, R).max(80, R),
    country: z.enum(COUNTRIES, R),
    logo: imageUrl().nullable().optional(),
    coverImage: imageUrl().nullable().optional(),
    zones: z.array(zoneSchema).min(1, R).max(10, R).refine(noOverlap, C.ZONE_OVERLAP),
    description: z.string(R).trim().max(1000, R).optional(),
    type: z.enum(Object.values(SHOP_TYPES), R).optional(),
});

const updateShopSchema = z.strictObject({
    name: z.string(R).trim().min(2, R).max(80, R).optional(),
    phone: shopPhone().optional(),
    city: z.string(R).trim().min(2, R).max(80, R).optional(),
    address: z.string(R).trim().min(5, R).max(200, R).optional(),
    logo: imageUrl().nullable().optional(),
    coverImage: imageUrl().nullable().optional(),
    description: z.string(R).trim().max(1000, R).optional(),
    type: z.enum(Object.values(SHOP_TYPES), R).optional(),
    zones: z.array(zoneSchema).min(1, R).max(10, R).refine(noOverlap, C.ZONE_OVERLAP).optional(),
    payments: z.array(z.enum(Object.values(PAYMENTS), R)).min(1, R).max(4, R).optional(),
})
    .refine(notEmpty, R);

// ---------- COLIS (COMMANDES) ----------
const parcelsQuery = z.object({
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(50).default(20),
    status: z.enum(Object.values(ORDER_STATUS)).optional(),
    search: z.string().trim().max(30).optional(),
});

const trackingSchema = z.strictObject({
    carrier: z.string(R).trim().min(2, R).max(40, R),
    number: z.string(R).trim().regex(/^[\w\- ]{4,40}$/, R),
});

const parcelStatusSchema = z.strictObject({
    status: z.enum([ORDER_STATUS.PREPARING, ORDER_STATUS.SHIPPED, ORDER_STATUS.DELIVERED], R),
    tracking: trackingSchema.optional(),
})
    .refine((d) => d.status !== ORDER_STATUS.SHIPPED || !!d.tracking, {
        message: MESSAGES.ORDER.TRACKING_REQUIRED,
        path: ["tracking"],
    })
    .refine((d) => d.status === ORDER_STATUS.SHIPPED || !d.tracking, { message: R, path: ["tracking"] });

const cancelParcelSchema = z.strictObject({
    reason: z.string(MESSAGES.ORDER.REASON_REQUIRED).trim().min(3, MESSAGES.ORDER.REASON_REQUIRED).max(200, R),
});

const shopRequestSchema = z.strictObject({
    name: z.string(R).trim().min(2, R).max(80, R),
    type: z.enum(Object.values(SHOP_TYPES), R),
    description: z.string(R).trim().min(10, R).max(1000, R),
    phone: shopPhone(),
    country: z.enum(COUNTRIES, R),
    city: z.string(R).trim().min(2, R).max(80, R),
    address: z.string(R).trim().min(5, R).max(200, R),
    currency: z.enum(Object.values(CURRENCIES), R),
    logo: httpsUrl().nullable().optional(),
    coverImage: httpsUrl().nullable().optional(),
});

module.exports = {
    createProductSchema, updateProductSchema,
    myProductsQuery, createShopSchema,
    updateShopSchema, parcelsQuery,
    parcelStatusSchema, cancelParcelSchema,
    shopRequestSchema
};

