require("module-alias/register");

const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const { ROLES } = require("@/constant/roles");

const userSchema = new mongoose.Schema(
    {
        name: { type: String, required: true, trim: true, minlength: 2, maxlength: 80 },
        email: { type: String, required: true, unique: true, lowercase: true, trim: true },
        phone: { type: String, required: true, unique: true, trim: true },
        password: { type: String, required: true, select: false },
        role: { type: String, enum: Object.values(ROLES), default: ROLES.USER },
        avatar: { type: String, default: null },
        courierOf: [{ type: mongoose.Schema.Types.ObjectId, ref: "Shop" }],
        pwdResetToken: { type: String, default: null },
        pwdResetExpires: { type: Date, default: null },
    },
    {
        timestamps: true,
        toJSON: {
            transform(_doc, ret) {
                ret.id = String(ret._id);
                delete ret._id;
                delete ret.__v;
                delete ret.password;
                return ret;
            }
        },
    }
);

// HASH THE PASSWORD BEFORE SAVING THE USER
userSchema.pre("save", async function () {
    if (!this.isModified("password")) return;
    this.password = await bcrypt.hash(this.password, 12);
});

userSchema.methods.comparePassword = function (plain) {
    return bcrypt.compare(plain, this.password);
};

module.exports = mongoose.model("User", userSchema);