require("module-alias/register");
const crypto = require("crypto");
const { env } = require("@/config/env");
const AppError = require("@/utils/app.error");
const { ROLES } = require("@/constant/roles");
const { MESSAGES } = require("@/constant/message");


const PURPOSES = {
    product: { folder: "voloo/products", roles: [ROLES.VENDOR] },
    "shop-logo": { folder: "voloo/shops/logos", roles: [ROLES.USER, ROLES.VENDOR] },
    "shop-cover": { folder: "voloo/shops/covers", roles: [ROLES.USER, ROLES.VENDOR] },
};

async function sign(req, res) {
    const { cloudName, apiKey, apiSecret } = env.cloudinary;
    if (!cloudName || !apiKey || !apiSecret) throw new AppError(503, MESSAGES.UPLOAD.UNAVAILABLE);

    const purpose = PURPOSES[req.body.purpose];
    if (!purpose.roles.includes(req.user.role)) throw new AppError(403, MESSAGES.AUTH.AUTORIZATION);

    const timestamp = Math.floor(Date.now() / 1000);
    const toSign = `folder=${purpose.folder}&timestamp=${timestamp}`;
    const signature = crypto.createHash("sha1").update(toSign + apiSecret).digest("hex");

    res.json({ cloudName, apiKey, timestamp, folder: purpose.folder, signature });
}

module.exports = { sign };