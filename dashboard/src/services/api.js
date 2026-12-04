import { API_URL } from "@/constant/config";
const TOKEN_KEY = "voloo_token";

export const getToken = () => localStorage.getItem(TOKEN_KEY) ?? sessionStorage.getItem(TOKEN_KEY);

export function clearToken() {
    localStorage.removeItem(TOKEN_KEY);
    sessionStorage.removeItem(TOKEN_KEY);
}

export function setToken(token, remember) {
    clearToken();
    (remember ? localStorage : sessionStorage).setItem(TOKEN_KEY, token);
}

export async function API(path, { method = "GET", body, auth = true } = {}) {
    const token = auth ? getToken() : null;

    let res;
    try {
        res = await fetch(`${API_URL}${path}`, {
            method,
            headers: {
                "Content-Type": "application/json",
                ...(token && { Authorization: `Bearer ${token}` }),
            },
            body: body ? JSON.stringify(body) : undefined,
        });
    } catch {
        throw new Error("Impossible de joindre le serveur.");
    }

    const data = await res.json().catch(() => null);

    if (!res.ok) {
        if (res.status === 401 && token) {
            clearToken();
            window.location.replace("/login");
        }
        const error = new Error(data?.message || "Erreur serveur");
        error.status = res.status;
        error.data = data;
        throw error;
    }
    return data;
}