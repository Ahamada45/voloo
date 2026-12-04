require("module-alias/register");
const mongoose = require("mongoose");
const Category = require("@/models/category.model");
const Product = require("@/models/product.model");
const AppError = require("@/utils/app.error");
const { categoryDTO } = require("@/utils/serialize");
const { MESSAGES } = require("@/constant/message");

const C = MESSAGES.CATALOG;
const duplicate = (err) => (err.code === 11000 ? new AppError(409, C.CATEGORY_EXISTS) : err);

const adminCategoryDTO = (c, productCount = 0) => ({
    id: String(c._id),
    slug: c.slug,
    label: c.label,
    icon: c.icon,
    order: c.order,
    productCount,
});

// PUBLIC
async function listCategories() {
    const docs = await Category.find().sort({ order: 1 }).lean();
    return docs.map(categoryDTO);
}

// ADMIN
async function listAdminCategories() {
    const [docs, counts] = await Promise.all([
        Category.find().sort({ order: 1, label: 1 }).lean(),
        Product.aggregate([{ $group: { _id: "$category", count: { $sum: 1 } } }]),
    ]);
    const byId = new Map(counts.map((c) => [String(c._id), c.count]));
    return docs.map((c) => adminCategoryDTO(c, byId.get(String(c._id)) ?? 0));
}

async function createCategory(data) {
    try {
        return adminCategoryDTO(await Category.create(data));
    } catch (err) {
        throw duplicate(err);
    }
}

async function updateCategory(id, data) {
    if (!mongoose.isValidObjectId(id)) throw new AppError(404, C.CATEGORY_NOT_FOUND);
    try {
        const doc = await Category.findByIdAndUpdate(id, { $set: data }, { returnDocument: "after", runValidators: true });
        if (!doc) throw new AppError(404, C.CATEGORY_NOT_FOUND);
        return adminCategoryDTO(doc, await Product.countDocuments({ category: doc._id }));
    } catch (err) {
        throw duplicate(err);
    }
}

async function deleteCategory(id) {
    if (!mongoose.isValidObjectId(id)) throw new AppError(404, C.CATEGORY_NOT_FOUND);
    if (await Product.exists({ category: id })) throw new AppError(409, C.CATEGORY_IN_USE);
    const doc = await Category.findByIdAndDelete(id);
    if (!doc) throw new AppError(404, C.CATEGORY_NOT_FOUND);
}

module.exports = {
    listCategories, listAdminCategories,
    createCategory, updateCategory,
    deleteCategory
};