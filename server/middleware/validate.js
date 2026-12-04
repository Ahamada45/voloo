require("module-alias/register");
const { MESSAGES } = require("@/constant/message");

const validate = (schema, source = "body") => (req, res, next) => {
    const result = schema.safeParse(req[source] ?? {});
    if (!result.success) {
        const issues = result.error.issues;
        const first = issues[0];
        const message =
            source === "body" && first && first.code !== "unrecognized_keys"
                ? first.message
                : MESSAGES.ERROR.REQUEST;
        return res.status(400).json({
            message,
            errors: issues.map((i) => ({ field: i.path.join("."), message: i.message })),
        });
    }
    if (source === "body") req.body = result.data;
    else req.validated = result.data;
    next();
};

module.exports = { validate };