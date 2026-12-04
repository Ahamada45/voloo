import { API } from "@/services/api";
import { setCurrencies } from "@/constant/currencies";

let loaded = false;

export async function preloadCurrencies() {
    if (loaded) return;
    try {
        const { currencies } = await API("/currencies", { auth: false });
        setCurrencies(currencies);
        loaded = true;
    } catch { }
}