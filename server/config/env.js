require("dotenv").config({ quiet: true });

for (const key of ["MONGODB_URI", "JWT_SECRET"]) {
    if (!process.env[key]) throw new Error(`Variable manquante dans .env : ${key}`);
}

const paymentMinutes = Number(process.env.PAYMENT_WINDOW_MINUTES);

const env = {
    port: Number(process.env.PORT ?? 4000),
    mongodbUri: process.env.MONGODB_URI,
    jwtSecret: process.env.JWT_SECRET,
    jwtExpires: process.env.JWT_EXPIRES ?? "7d",
    corsOrigins: (process.env.CORS_ORIGINS ?? "").split(",").map((s) => s.trim()).filter(Boolean),
    isProd: process.env.NODE_ENV === "production",
    paymentWindowMinutes: Number.isFinite(paymentMinutes) && paymentMinutes > 0 ? paymentMinutes : 1440,
    cloudinary: {
        cloudName: process.env.CLOUDINARY_CLOUD_NAME,
        apiKey: process.env.CLOUDINARY_API_KEY,
        apiSecret: process.env.CLOUDINARY_API_SECRET,
    },
};


module.exports = { env };