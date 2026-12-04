require("module-alias/register");

const mongoose = require("mongoose");
const { COUNTRIES } = require("@/constant/countries");
const { LIEUXS } = require("@/constant/lieux");

const addressSchema = new mongoose.Schema(
    {
        user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
        label: { type: String, enum: Object.values(LIEUXS), default: LIEUXS.DOMICILE },
        name: { type: String, required: true, trim: true, minlength: 2, maxlength: 80 },
        country: { type: String, enum: COUNTRIES, required: true },
        phone: { type: String, required: true, trim: true },
        city: { type: String, required: true, trim: true, minlength: 2, maxlength: 80 },
        street: { type: String, required: true, trim: true, minlength: 5, maxlength: 200 },
        postal: { type: String, trim: true, maxlength: 100, default: "" },
        isDefault: { type: Boolean, default: false },
    },
    { timestamps: true }
);

addressSchema.index({ user: 1, isDefault: 1 }, { unique: true, partialFilterExpression: { isDefault: true } });

module.exports = mongoose.model("Address", addressSchema);