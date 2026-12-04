import { API, setToken } from "@/services/api";
import { ALLOWED_ROLES } from "@/constant/roles";

export async function loginRequest({ identifier, password, remember }) {
    const { token, user } = await API("/auth/login", {
        method: "POST",
        body: { identifier, password },
        auth: false,
    });

    if (!ALLOWED_ROLES.includes(user.role)) {
        throw new Error("Accès réservé aux administrateurs et aux vendeurs.");
    }

    setToken(token, remember);
    return user;
}

export async function fetchMe() {
    const { user } = await API("/auth/me");
    return user;
}