require("module-alias/register");

const { z } = require("zod");
const { MESSAGES } = require("@/constant/message");
const { COUNTRIES } = require("@/constant/countries");
const { LIEUXS } = require("@/constant/lieux");

const R = MESSAGES.ERROR.REQUEST;
const notEmpty = (d) => Object.keys(d).length > 0;

const fields = {
    label: z.enum(Object.values(LIEUXS), R),
    name: z.string(R).trim().min(2, R).max(80, R),
    country: z.enum(COUNTRIES, R),
    phone: z.string(R).trim().min(6, MESSAGES.AUTH.INVALID_PHONE).max(20, MESSAGES.AUTH.INVALID_PHONE),
    city: z.string(R).trim().min(2, R).max(80, R),
    street: z.string(R).trim().min(5, R).max(200, R),
    postal: z.string(R).trim().max(100, R),
    isDefault: z.boolean(R),
};

const createAddressSchema = z.strictObject({
    name: fields.name,
    country: fields.country,
    phone: fields.phone,
    city: fields.city,
    street: fields.street,
    label: fields.label.optional(),
    postal: fields.postal.optional(),
    isDefault: fields.isDefault.optional(),
});

const updateAddressSchema = z
    .strictObject({
        name: fields.name.optional(),
        country: fields.country.optional(),
        phone: fields.phone.optional(),
        city: fields.city.optional(),
        street: fields.street.optional(),
        label: fields.label.optional(),
        postal: fields.postal.optional(),
        isDefault: fields.isDefault.optional(),
    })
    .refine(notEmpty, R);

module.exports = { createAddressSchema, updateAddressSchema };