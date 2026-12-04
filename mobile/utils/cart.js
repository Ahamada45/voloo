import { BASE_CURRENCY } from "@/constant/currencies";
import { allowedPayments, getZone, shippingFor } from "@/utils/shipping";

export function groupByShop(items, countryCode) {
    const map = new Map();
    items.forEach((item) => {
        const shop = item.product.shop;
        const id = shop?.id ?? "none";
        if (!map.has(id)) map.set(id, { shop, items: [] });
        map.get(id).items.push(item);
    });

    return [...map.values()].map((g) => {
        const subtotal = g.items.reduce((sum, i) => sum + i.product.prix * i.quantity, 0);
        const zone = getZone(g.shop, countryCode);
        const deliverable = !g.shop || !!zone;
        const shipping = zone ? shippingFor(g.shop, subtotal, countryCode) : 0;
        return {
            ...g, subtotal, zone, deliverable, shipping,
            currency: g.shop?.currency ?? BASE_CURRENCY,
            payments: allowedPayments(g.shop, countryCode),
            total: subtotal + shipping,
        };
    });
}