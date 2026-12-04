import { BASE_CURRENCY } from "@/constant/currencies";

export function sumByCurrency(list, getCurrencyOf, getAmount) {
    const sums = new Map();
    list.forEach((x) => {
        const cur = getCurrencyOf(x) ?? BASE_CURRENCY;
        sums.set(cur, (sums.get(cur) ?? 0) + getAmount(x));
    });
    return [...sums].map(([currency, amount]) => ({ currency, amount }));
};

export const currencyDecimals = (code) => (CURRENCIES[code] ?? { decimals: 2 }).decimals;