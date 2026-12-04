const mongoose = require("mongoose");

const categorySchema = new mongoose.Schema(
    {
        slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
        label: { type: String, required: true, trim: true },
        icon: { type: String, default: "Package" },
        order: { type: Number, default: 0 },
    },
    { timestamps: true }
);

module.exports = mongoose.model("Category", categorySchema);