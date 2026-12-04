require("module-alias/register");

const mongoose = require("mongoose");
const { PRODUCT_STATUS } = require("@/constant/status");

const variantSchema = new mongoose.Schema(
    {
        key: { type: String, required: true, trim: true },
        color: {
            label: { type: String, trim: true },
            hex: { type: String, trim: true },
            image: { type: String },
        },
        size: { type: String, trim: true },
        stock: { type: Number, required: true, min: 0, default: 0 },
    },
    { _id: false }
);

const productSchema = new mongoose.Schema(
    {
        shop: { type: mongoose.Schema.Types.ObjectId, ref: "Shop", required: true },
        category: { type: mongoose.Schema.Types.ObjectId, ref: "Category", required: true },
        name: { type: String, required: true, trim: true, minlength: 2, maxlength: 200 },
        description: { type: String, trim: true, maxlength: 5000, default: "" },
        prix: { type: Number, required: true, min: 0 },
        prixold: { type: Number, min: 0, default: null },
        images: {
            type: [String],
            validate: { validator: (v) => v.length <= 10, message: "10 images maximum." },
        },
        stock: { type: Number, min: 0, default: 0 },
        variants: [variantSchema],
        discount: { type: Number, default: 0, min: 0, max: 100 },
        rating: {
            average: { type: Number, default: 0, min: 0, max: 5 },
            count: { type: Number, default: 0, min: 0 },
        },
        rejectionReason: { type: String, trim: true, maxlength: 300, default: null },
        status: { type: String, enum: Object.values(PRODUCT_STATUS), default: PRODUCT_STATUS.DRAFT },
    },
    { timestamps: true }
);

productSchema.index({ status: 1, category: 1, createdAt: -1 });
productSchema.index({ shop: 1, status: 1 });

productSchema.pre("validate", function () {
    if (this.prixold != null && this.prixold <= this.prix) {
        this.invalidate("prixold", "Le prix barré doit être supérieur au prix.");
    }
    const keys = this.variants.map((v) => v.key);
    if (new Set(keys).size !== keys.length) {
        this.invalidate("variants", "Chaque variante doit avoir un identifiant unique.");
    }
});

module.exports = mongoose.model("Product", productSchema);