const CURRENCIES = {
    MAD: { symbol: "DH", decimals: 2 },
    KMF: { symbol: "KMF", decimals: 0 },
    EUR: { symbol: "€", decimals: 2 },
    UDS: { symbol: "$", decimals: 2 },
};

export function formatMoney(value, currency = "MAD") {
    const n = Number(value);
    if (!Number.isFinite(n)) return "";

    const { symbol, decimals } = CURRENCIES[currency] ?? { symbol: currency, decimals: 2 };
    const [int, dec] = Math.abs(n).toFixed(decimals).split(".");
    const thousands = int.replace(/\B(?=(\d{3})+(?!\d))/g, "\u00A0");

    return `${n < 0 ? "_" : ""}${dec ? `${thousands}.${dec}` : thousands}\u00A0${symbol}`;
}

export const currencyDecimals = (code) => (CURRENCIES[code] ?? { decimals: 2 }).decimals;