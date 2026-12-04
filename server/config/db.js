require("module-alias/register");

const mongoose = require("mongoose");
const { env } = require("@/config/env");

async function connectDB() {
    await mongoose.connect(env.mongodbUri);
    console.log("Connexion Voloo connectée avec succès !");
}

module.exports = { connectDB };