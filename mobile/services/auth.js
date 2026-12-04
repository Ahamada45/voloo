import { API } from "@/services/api";
import { clearToken, setToken } from "@/services/session";

export async function login(identifier, password) {
    const { token, user } = await API("/auth/login",
        {
            method: "POST",
            auth: false,
            body: { identifier, password }
        });
    await setToken(token);
    return user;
}

export async function register({ name, email, phone, password, confirm, accepted }) {
    const { token, user } = await API("/auth/register", {
        method: "POST",
        auth: false,
        body: { name, email, phone, password, confirmPassword: confirm, acceptTerms: accepted === true },
    });
    await setToken(token);
    return user;
}

export async function fetchMe() {
    const { user } = await API("/auth/me");
    return user;
}

export const logout = () => clearToken();