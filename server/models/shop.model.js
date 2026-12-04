require("module-alias/register");
const mongoose = require("mongoose");
const { COUNTRIES } = require("@/constant/countries");
const { PAYMENTS } = require("@/constant/payments");
const { SHOP_STATUS } = require("@/constant/status");
const { CURRENCIES } = require("@/constant/currencies");
const { SHOP_TYPES } = require("@/constant/shopTypes");

const allowedCountries = new Set(COUNTRIES);
const validCountry = {
    validator: (v) => allowedCountries.has(v),
    message: (props) => `${props.value} n'est pas un pays disponible.`,
};

const zoneSchema = new mongoose.Schema(
    {
        countries: {
            type: [{ type: String, validate: validCountry }],
            validate: { validator: (v) => v.length > 0, message: "Une zone doit avoir au moins un pays." },
        },
        fee: { type: Number, min: 0, default: 0 },
        freeAbove: { type: Number, min: 0, default: null },
        days: {
            type: [Number],
            validate: {
                validator: (v) => v.length === 2 && v[0] >= 0 && v[0] <= v[1],
                message: "days doit être [minimum, maximum].",
            },
        },
        payments: [{ type: String, enum: Object.values(PAYMENTS) }],
    },
    { _id: false }
);

const shopSchema = new mongoose.Schema(
    {
        name: { type: String, required: true, trim: true, minlength: 2, maxlength: 80 },
        owner: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
        logo: { type: String, default: null },
        description: { type: String, trim: true, maxlength: 1000, default: "" },
        type: { type: String, enum: Object.values(SHOP_TYPES), default: SHOP_TYPES.INDIVIDUAL },
        statusReason: { type: String, trim: true, maxlength: 300, default: null },
        phone: { type: String, required: true, unique: true, trim: true }, country: { type: String, required: true, validate: validCountry },
        city: { type: String, trim: true, maxlength: 80, default: "" },
        address: { type: String, trim: true, maxlength: 200, default: "" },
        coverImage: { type: String, default: null },
        rating: {
            average: { type: Number, default: 0, min: 0, max: 5 },
            count: { type: Number, default: 0, min: 0 },
        },
        zones: [zoneSchema],
        currency: { type: String, enum: Object.values(CURRENCIES), required: true, default: CURRENCIES.MAD },
        status: { type: String, enum: Object.values(SHOP_STATUS), default: SHOP_STATUS.PENDING, index: true },
    },
    { timestamps: true }
);

shopSchema.pre("validate", function () {
    const all = this.zones.flatMap((z) => z.countries);
    if (new Set(all).size !== all.length) {
        this.invalidate("zones", "Un pays ne peut appartenir qu'à une seule zone de livraison.");
    }

    this.zones.forEach((z) => {
        const hasHome = z.countries.includes(this.country);
        if (hasHome && z.countries.length > 1) {
            this.invalidate("zones", "La zone du pays de la boutique ne peut pas contenir d'autres pays.");
        }
        if (!hasHome) z.payments = z.payments.filter((p) => p !== PAYMENTS.COD);
    });
});

module.exports = mongoose.model("Shop", shopSchema);