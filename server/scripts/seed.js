require("module-alias/register");

const crypto = require("crypto");
const mongoose = require("mongoose");
const { env } = require("@/config/env");
const { connectDB } = require("@/config/db");
const User = require("../models/user.model");
const Category = require("@/models/category.model");
const Shop = require("@/models/shop.model");
const Product = require("@/models/product.model");
const { ROLES } = require("@/constant/roles");
const { PRODUCT_STATUS, SHOP_STATUS } = require("@/constant/status");
const data = require("./seed.data");

async function run() {
    if (env.isProd) throw new Error("Le script de données de test est interdit en production.");
    const reset = process.argv.includes("--reset");

    await connectDB();

    const existing = (await Promise.all([Category, Shop, Product].map((m) => m.countDocuments()))).reduce((a, b) => a + b, 0);
    if (existing > 0 && !reset) {
        console.log("La base contient déjà des données. Relance avec --reset pour les remplacer (npm run seed:reset).");
        return;
    }
    if (reset) {
        await Promise.all([Product.deleteMany({}), Shop.deleteMany({}), Category.deleteMany({})]);
        console.log("Catégories, boutiques et produits supprimés.");
    }

    // comptes vendeurs
    const password = process.env.SEED_PASSWORD || crypto.randomBytes(9).toString("base64url");
    const owners = {};
    const created = [];
    for (const v of data.vendors) {
        let user = await User.findOne({ email: v.email });
        if (!user) {
            user = await User.create({ name: v.name, email: v.email, phone: v.phone, password, role: ROLES.VENDOR });
            created.push(v.email);
        }
        owners[v.key] = user;
    }

    // catégories
    const categories = {};
    for (const c of data.categories) categories[c.slug] = await Category.create(c);

    // boutiques (create : les règles du modèle s'appliquent)
    const shops = {};
    for (const s of data.shops) {
        const { key, ...fields } = s;
        shops[key] = await Shop.create({ ...fields, owner: owners[key]._id, status: SHOP_STATUS.ACTIVE });
    }

    // produits : insérés à l'envers pour que le premier de la liste soit le plus récent
    for (const p of [...data.products].reverse()) {
        await Product.create({
            ...p,
            shop: shops[p.shop]._id,
            category: categories[p.category]._id,
            status: PRODUCT_STATUS.PUBLISHED,
        });
    }

    console.log(`OK : ${data.categories.length} catégories, ${data.shops.length} boutiques, ${data.products.length} produits.`);
    if (created.length) {
        console.log("\nComptes vendeurs créés (notez le mot de passe, il ne sera plus affiché) :");
        created.forEach((e) => console.log(`  ${e}`));
        console.log(`  mot de passe : ${password}`);
    }
}

run()
    .catch((err) => {
        console.error("Échec :", err.message);
        process.exitCode = 1;
    })
    .finally(() => mongoose.disconnect());