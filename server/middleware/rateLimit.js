require("module-alias/register");

const { rateLimit } = require("express-rate-limit");
const { env } = require("@/config/env");
const { MESSAGES } = require("@/constant/message");

const authLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: env.isProd ? 20 : 200,
    standardHeaders: true,
    legacyHeaders: false,
    message: { message: MESSAGES.AUTH.TOO_MANY },
});

const writeLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: env.isProd ? 120 : 1000,
    standardHeaders: true,
    legacyHeaders: false,
    message: { message: MESSAGES.AUTH.TOO_MANY },
});

const quoteLimiter = rateLimit({
    windowMs: 60 * 1000,
    limit: env.isProd ? 60 : 600,
    standardHeaders: true,
    legacyHeaders: false,
    message: { message: MESSAGES.AUTH.TOO_MANY },
});

module.exports = { authLimiter, writeLimiter, quoteLimiter };
