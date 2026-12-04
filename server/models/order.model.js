require("module-alias/register");
const mongoose = require("mongoose");
const { COUNTRIES } = require("@/constant/countries");
const { CURRENCIES } = require("@/constant/currencies");
const { PAYMENTS } = require("@/constant/payments");
const { ORDER_STATUS, REFUND_STATUS } = require("@/constant/status");

const { ObjectId } = mongoose.Schema.Types;

const itemSchema = new mongoose.Schema(
    {
        product: { type: ObjectId, ref: "Product", required: true },
        variantKey: { type: String, default: null },
        name: { type: String, required: true },
        image: { type: String, default: null },
        variant: { color: String, hex: String, size: String },
        prix: { type: Number, required: true, min: 0 },
        quantity: { type: Number, required: true, min: 1 },
    },
    { _id: false }
);

const historySchema = new mongoose.Schema(
    {
        status: { type: String, required: true },
        at: { type: Date, default: Date.now },
        note: { type: String },
    },
    { _id: false }
);

// UN COLIS = UNE BOUTIQUE
const subOrderSchema = new mongoose.Schema({
    shop: { type: ObjectId, ref: "Shop", required: true },
    shopName: { type: String, required: true },
    currency: { type: String, enum: Object.values(CURRENCIES), required: true },
    items: { type: [itemSchema], validate: { validator: (v) => v.length > 0, message: "Un colis doit contenir au moins un article." } },
    subtotal: { type: Number, required: true, min: 0 },
    shipping: { type: Number, required: true, min: 0 },
    total: { type: Number, required: true, min: 0 },
    payment: { type: String, enum: Object.values(PAYMENTS), required: true },
    status: { type: String, enum: Object.values(ORDER_STATUS), required: true },
    paid: { type: Boolean, default: false },
    refundStatus: { type: String, enum: Object.values(REFUND_STATUS), default: REFUND_STATUS.NONE },
    refundedAt: { type: Date, default: null },
    estimatedDelivery: { type: Date, default: null },
    expiresAt: { type: Date, default: null },
    tracking: { carrier: String, number: String },
    returnUntil: { type: Date, default: null },
    courier: { type: ObjectId, ref: "User", default: null },
    courierAssignedAt: { type: Date, default: null },
    deliveryCode: {
        value: { type: String, default: null },
        attempts: { type: Number, default: 0 },
        lockedUntil: { type: Date, default: null },
    },
    history: [historySchema],
});

const orderSchema = new mongoose.Schema(
    {
        number: { type: String, required: true, unique: true },
        user: { type: ObjectId, ref: "User", required: true },
        idempotencyKey: { type: String },
        address: {
            name: { type: String, required: true },
            phone: { type: String, required: true },
            country: { type: String, enum: COUNTRIES, required: true },
            city: { type: String, required: true },
            street: { type: String, required: true },
            details: { type: String, default: "" },
        },
        currency: { type: String, enum: Object.values(CURRENCIES), required: null },
        total: { type: Number, min: 0, required: null },
        subOrders: [subOrderSchema],
    },
    { timestamps: true }
);

orderSchema.index({ "subOrders.courier": 1, createdAt: -1 });
orderSchema.index({ user: 1, createdAt: -1 });
orderSchema.index({ user: 1, idempotencyKey: 1 }, { unique: true, partialFilterExpression: { idempotencyKey: { $type: "string" } } });
orderSchema.index({ "subOrders.shop": 1, createdAt: -1 });
orderSchema.index({ "subOrders.status": 1, "subOrders.expiresAt": 1 });

module.exports = mongoose.model("Order", orderSchema);