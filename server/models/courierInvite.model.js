require("module-alias/register");
const mongoose = require("mongoose");
const { INVITE_STATUS } = require("@/constant/courier");

const { ObjectId } = mongoose.Schema.Types;

const inviteSchema = new mongoose.Schema(
    {
        shop: { type: ObjectId, ref: "Shop", required: true },
        user: { type: ObjectId, ref: "User", required: true },
        status: { type: String, enum: Object.values(INVITE_STATUS), default: INVITE_STATUS.PENDING },
    },
    { timestamps: true }
);

inviteSchema.index({ user: 1, status: 1 });
inviteSchema.index({ shop: 1, status: 1 });
inviteSchema.index({ shop: 1, user: 1 }, { unique: true, partialFilterExpression: { status: INVITE_STATUS.PENDING } });

module.exports = mongoose.model("CourierInvite", inviteSchema);