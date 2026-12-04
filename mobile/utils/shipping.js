import { PAYMENT_METHODS } from "@/constant/payments";

export const getZone = (shop, countryCode) =>
    shop?.zones?.find((z) => z.countries.includes(countryCode)) ?? null;

export const isDeliverable = (shop, countryCode) => !!getZone(shop, countryCode);

export const isInternational = (shop, countryCode) => !!shop?.country && shop.country !== countryCode;

export function allowedPayments(shop, countryCode) {
    const zone = getZone(shop, countryCode);
    if (!zone) return [];
    return isInternational(shop, countryCode)
        ? zone.payments.filter((p) => PAYMENT_METHODS[p]?.online)
        : zone.payments;
}

export function shippingFor(shop, subtotal, countryCode) {
    const zone = getZone(shop, countryCode);
    if (!zone) return 0;
    if (zone.freeAbove != null && subtotal >= zone.freeAbove) return 0;
    return zone.fee ?? 0;
}

const MONTHS = [
    "janvier", "février",
    "mars", "avril",
    "mai", "juin",
    "juillet", "août",
    "septembre", "octobre",
    "novembre", "décembre"
];

// DATE DE LIVRAISON
export function deliveryDate(zone) {
    if (!zone?.days) return null;
    const d = new Date();
    d.setDate(d.getDate() + zone.days[1]);
    return d;
}

export const formatDate = (d) => `${String(d.getDate()).padStart(2, "0")} ${MONTHS[d.getMonth()]}`;