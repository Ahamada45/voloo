import * as SecureStore from "expo-secure-store";

const KEY = "voloo.token";
let token = null;
let onUnauthorized = null;

export const getToken = () => token;

export async function loadToken() {
    try {
        token = await SecureStore.getItemAsync(KEY);
    } catch {
        token = null;
    }
    return token;
}

export async function setToken(t) {
    token = t;
    try {
        await SecureStore.setItemAsync(KEY, t);
    } catch { }
}

export async function clearToken() {
    token = null;
    try {
        await SecureStore.deleteItemAsync(KEY);
    } catch { }
}

export const setUnauthorizedHandler = (fn) => { onUnauthorized = fn; };
export const notifyUnauthorized = () => onUnauthorized?.();