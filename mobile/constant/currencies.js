export const BASE_CURRENCY = "MAD";

export const CURRENCIES = [
    "MAD",
    "KMF",
    "EUR",
    "USD"
];

const DEFAULTS = {
    MAD: { symbol: "DH", decimals: 2 },
    KMF: { symbol: "KMF", decimals: 0 },
    EUR: { symbol: "€", decimals: 2 },
    USD: { symbol: "$", decimals: 2 },
};

let table = DEFAULTS;

export const CURRENCY_NAMES = {
    MAD: "Dirham marocain",
    KMF: "Franc comorien",
    EUR: "Euro",
    USD: "Dollar américain",
};

export const currencyLabel = (code) => `${code} - ${CURRENCY_NAMES[code] ?? code}`;
export const getCurrency = (code) => table[code] ?? { symbol: code ?? "", decimals: 2 };
export const setCurrencies = (list) => {
    table = Object.fromEntries(list.map((c) => [c.code, { symbol: c.symbol, decimals: c.decimals }]));
};