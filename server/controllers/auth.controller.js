require("module-alias/register");

const authService = require("@/services/auth.service");
const { signToken } = require("@/utils/token");
const { MESSAGES } = require("@/constant/message");

async function register(req, res) {
    const { name, email, phone, password } = req.body;
    const user = await authService.registerUser({ name, email, phone, password });
    res.status(201).json({ message: MESSAGES.AUTH.REGISTER, token: signToken(user._id), user });
}

async function login(req, res) {
    const user = await authService.loginUser(req.body);
    res.json({ message: MESSAGES.AUTH.LOGIN, token: signToken(user._id), user });
}

function me(req, res) {
    res.json({ user: req.user });
}

module.exports = { register, login, me };