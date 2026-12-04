require("module-alias/register");
const User = require("@/models/user.model");
const AppError = require("@/utils/app.error");
const { verifyToken } = require("@/utils/token");
const { MESSAGES } = require("@/constant/message");

async function protect(req, _res, next) {
    const header = req.headers.authorization ?? "";
    const token = header.startsWith("Bearer ") ? header.slice(7) : null;
    if (!token) throw new AppError(401, MESSAGES.AUTH.NEED_LOGIN);

    let payload;
    try {
        payload = verifyToken(token);
    } catch {
        throw new AppError(401, MESSAGES.AUTH.EXPIRED);
    }

    const user = await User.findById(payload.sub);
    if (!user) throw new AppError(401, MESSAGES.AUTH.EXPIRED);

    req.user = user;
    next();
}

const restrictTo = (...roles) => (req, _res, next) =>
    roles.includes(req.user?.role) ? next() : next(new AppError(403, MESSAGES.AUTH.AUTORIZATION));

module.exports = { protect, restrictTo };