import { API_URL } from "@/constant/config";
import { getToken, notifyUnauthorized } from "@/services/session";

const TIMEOUT_MS = 15000;

export class ApiError extends Error {
    constructor(status, message, data = null) {
        super(message);
        this.status = status;
        this.data = data;
    }
}

export const toQuery = (params = {}) => {
    const s = Object.entries(params)
        .filter(([, v]) => v !== undefined && v !== null && v !== "")
        .map(([k, v]) => `${encodeURIComponent(k)}=${encodeURIComponent(v)}`)
        .join("&");
    return s ? `?${s}` : "";
};

export async function API(path, { method = "GET", body, headers = {}, auth = true } = {}) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
    const token = getToken();

    let res;
    try {
        res = await fetch(`${API_URL}${path}`, {
            method,
            headers: {
                Accept: "application/json",
                ...(body ? { "Content-Type": "application/json" } : {}),
                ...(auth && token ? { Authorization: `Bearer ${token}` } : {}),
                ...headers,
            },
            body: body ? JSON.stringify(body) : undefined,
            signal: controller.signal,
        });
    } catch (err) {
        throw new ApiError(
            0,
            err.name === "AbortError"
                ? "Le serveur met trop de temps à répondre."
                : "Connexion impossible. Vérifiez votre connexion internet."
        );
    } finally {
        clearTimeout(timer);
    }

    if (res.status === 204) return null;

    let data = null;
    try { data = await res.json(); } catch { }

    if (!res.ok) {
        if (res.status === 401 && auth && token) notifyUnauthorized();
        throw new ApiError(res.status, data?.message ?? "Une erreur est survenue.", data);
    }
    return data;
}

export const getErrorMessage = (err) =>
    err instanceof ApiError ? err.message : "Une erreur inattendue est survenue.";