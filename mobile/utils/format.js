import { BASE_CURRENCY, getCurrency } from "@/constant/currencies";

export function formatPrix(value, currency) {
    const n = Number(value);
    if (!Number.isFinite(n)) return "";

    const { symbol, decimals } = getCurrency(currency ?? BASE_CURRENCY);
    const [entier, decimales] = Math.abs(n).toFixed(decimals).split(".");
    const milliers = entier.replace(/\B(?=(\d{3})+(?!\d))/g, "\u00A0");
    const nombre = decimals > 0 ? `${milliers}.${decimales}` : milliers;

    return `${n < 0 ? "-" : ""}${nombre}\u00A0${symbol}`;
}

export const formatAmounts = (list, sep = " + ") =>
    list.length ? list.map((a) => formatPrix(a.amount, a.currency)).join(sep) : formatPrix(0);
export const formatProductPrix = (product, value = product?.prix) =>
    formatPrix(value, product?.shop?.currency);