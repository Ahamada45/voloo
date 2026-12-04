require("module-alias/register");
const crypto = require("crypto");
const { DELIVERY_CODE: D } = require("@/constant/delivery");

const freshCode = () => ({
    value: String(crypto.randomInt(0, 10 ** D.LENGTH)).padStart(D.LENGTH, "0"),
    attempts: 0,
    lockedUntil: null,
});

const qrPayload = (parcelId, code) => `voloo:${parcelId}:${code}`;

module.exports = { freshCode, qrPayload };