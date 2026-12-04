require("module-alias/register");

const mongoose = require("mongoose");
const { connectDB } = require("@/config/db");
const User = require("@/models/user.model");
const { ROLES } = require("@/constant/roles");
const { normalizePhone } = require("@/utils/phone");

async function run() {
    const [name, email, phone] = process.argv.slice(2);
    const password = process.env.ADMIN_PASSWORD;
    if (!name || !email || !phone || !password) {
        throw new Error('Usage : $env:ADMIN_PASSWORD="..." ; node scripts/create-admin.js "Nom" email telephone');
    }
    if (password.length < 12) throw new Error("Le mot de passe administrateur doit avoir au moins 12 caractères.");

    await connectDB();
    const existing = await User.findOne({ email: email.toLowerCase() });
    if (existing) {
        existing.role = ROLES.ADMIN;
        await existing.save();
        console.log("Compte existant promu administrateur.");
        return;
    }
    await User.create({ name, email, phone: normalizePhone(phone), password, role: ROLES.ADMIN });
    console.log("Administrateur créé.");
}

run()
    .catch((err) => {
        console.error("Échec :", err.message);
        process.exitCode = 1;
    })
    .finally(() => mongoose.disconnect());


   