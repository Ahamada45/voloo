require("module-alias/register");
const crypto = require("crypto");
const AppError = require("@/utils/app.error");
const { env } = require("@/config/env");
const { MESSAGES } = require("@/constant/message");

const FOLDERS = { "shop-logo": "logo", "shop-cover": "cover" };

function signUpload(user, purpose) {
    const { cloudName, apiKey, apiSecret } = env.cloudinary;
    if (!cloudName || !apiKey || !apiSecret) throw new AppError(503, MESSAGES.CATALOG.UPLOAD_UNAVAILABLE);

    const timestamp = Math.floor(Date.now() / 1000);
    const folder = `voloo/shops/${user._id}/${FOLDERS[purpose]}`;
    const signature = crypto
        .createHash("sha1")
        .update(`folder=${folder}&timestamp=${timestamp}${apiSecret}`)
        .digest("hex");

    return {
        uploadUrl: `https://api.cloudinary.com/v1_1/${cloudName}/image/upload`,
        apiKey,
        timestamp,
        folder,
        signature,
    };
}

module.exports = { signUpload };