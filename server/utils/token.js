require("module-alias/register");

jwt = require("jsonwebtoken");
const { env } = require("@/config/env");

const signToken = (userId) =>
    jwt.sign({ sub: String(userId) }, env.jwtSecret, { algorithm: "HS256", expiresIn: env.jwtExpires });

const verifyToken = (token) => jwt.verify(token, env.jwtSecret, { algorithms: ["HS256"] });

module.exports = { signToken, verifyToken };