require("module-alias/register");

const bcrypt = require("bcryptjs");
const User = require("@/models/user.model");
const AppError = require("@/utils/app.error");
const { normalizePhone } = require("@/utils/phone");
const { MESSAGES } = require("@/constant/message");
const { ROLES } = require("@/constant/roles");


const DUMMY_HASH = bcrypt.hashSync("voloo-dummy-password", 12);

async function registerUser({ name, email, phone, password, role = ROLES.USER }) {
    try {
        return await User.create({ name, email, phone: normalizePhone(phone), password, role });
    } catch (err) {
        if (err.code === 11000) {
            const field = Object.keys(err.keyPattern ?? {})[0];
            throw new AppError(409, field === "phone" ? MESSAGES.AUTH.PHONE_EXISTS : MESSAGES.AUTH.EMAIL_EXISTS);
        }
        throw err;
    }
}

async function loginUser({ identifier, password }) {
    let query;
    if (identifier.includes("@")) {
        query = { email: identifier.toLowerCase() };
    } else {
        const phone = normalizePhone(identifier);
        if (!phone) throw new AppError(401, MESSAGES.AUTH.INVALID);
        query = { phone };
    }

    const user = await User.findOne(query).select("+password");
    const ok = await bcrypt.compare(password, user?.password ?? DUMMY_HASH);
    if (!user || !ok) throw new AppError(401, MESSAGES.AUTH.INVALID);
    return user;
}

module.exports = { registerUser, loginUser };