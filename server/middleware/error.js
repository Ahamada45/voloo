require("module-alias/register");

const AppError = require("@/utils/app.error");
const { MESSAGES } = require("@/constant/message");

const notFound = (_req, _res, next) => next(new AppError(404, MESSAGES.ERROR.NOT_FOUND));

function errorHandler(err, _req, res, _next) {
    if (err instanceof AppError) return res.status(err.status).json({ message: err.message, ...(err.extra ?? {}) });
    if (err.type === "entity.parse.failed" || err.type === "entity.too.large") {
        return res.status(400).json({ message: MESSAGES.ERROR.REQUEST });
    }
    if (err.name === "ValidationError") {
        const first = Object.values(err.errors ?? {})[0];
        if (first && first.name !== "CastError") {
            return res.status(400).json({ message: first.message ?? MESSAGES.ERROR.REQUEST });
        }
    }
    if (err.name === "CastError") return res.status(400).json({ message: MESSAGES.ERROR.REQUEST });
    console.error(err);
    res.status(500).json({ message: MESSAGES.ERROR.SERVER });
}

module.exports = { notFound, errorHandler };