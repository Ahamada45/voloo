const CURRENCIES = {
    MAD: "MAD",
    KMF: "KMF",
    EUR: "EUR",
    USD: "USD"
};

// NOMBRE DE DECIMALES PAR DEVISE
const CURRENCY_INFO = {
    MAD: { symbol: "DH", decimals: 2 },
    KMF: { symbol: "KMF", decimals: 0 },
    EUR: { symbol: "€", decimals: 2 },
    USD: { symbol: "$", decimals: 2 },
};

const BASE_CURRENCY = CURRENCIES.MAD;
const toMinor = (amount, cur = BASE_CURRENCY) => Math.round(amount * 10 ** CURRENCY_INFO[cur].decimals);
const fromMinor = (minor, cur = BASE_CURRENCY) => minor / 10 ** CURRENCY_INFO[cur].decimals;

module.exports = { CURRENCIES, CURRENCY_INFO, BASE_CURRENCY, toMinor, fromMinor };