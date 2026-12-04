require("module-alias/register");

const app = require("@/app");
const { env } = require("@/config/env");
const { connectDB } = require("@/config/db");

(async () => {
    await connectDB();
    require("@/jobs/expireOrders").start();
    app.listen(env.port, "0.0.0.0", () => console.log(`API sur http://localhost:${env.port}`));
})().catch((err) => {
    console.error("Démarrage impossible :", err.message);
    process.exit(1);
});