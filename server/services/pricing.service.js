require("module-alias/register");
const Product = require("@/models/product.model");
const { PRODUCT_STATUS, SHOP_STATUS } = require("@/constant/status");
const { PAYMENTS } = require("@/constant/payments");
const { BASE_CURRENCY, toMinor, fromMinor } = require("@/constant/currencies");

const DAY = 24 * 3600 * 1000;

function mergeItems(items) {
    const merged = new Map();
    for (const it of items) {
        const key = it.variantId ? `${it.productId}:${it.variantId}` : it.productId;
        const prev = merged.get(key);
        merged.set(key, prev ? { ...prev, quantity: prev.quantity + it.quantity } : { ...it, key });
    }
    return [...merged.values()];
}

async function priceCart({ country, items }) {
    const merged = mergeItems(items);
    const ids = [...new Set(merged.map((i) => i.productId))];

    const docs = await Product.find({ _id: { $in: ids }, status: PRODUCT_STATUS.PUBLISHED })
        .populate({ path: "shop", select: "name logo country rating zones status currency" })
        .lean();
    const byId = new Map(docs.map((p) => [String(p._id), p]));

    const groups = new Map();
    const unavailable = [];

    for (const it of merged) {
        const product = byId.get(it.productId);
        const shop = product?.shop;
        const gone = { key: it.key, productId: it.productId, variantId: it.variantId ?? null };

        if (!product || shop?.status !== SHOP_STATUS.ACTIVE) { unavailable.push(gone); continue; }

        const hasVariants = product.variants?.length > 0;
        const variant = hasVariants ? product.variants.find((v) => v.key === it.variantId) : null;
        if (hasVariants && !variant) { unavailable.push(gone); continue; }

        const cur = shop.currency ?? BASE_CURRENCY;
        const available = Math.max(variant ? variant.stock : product.stock, 0);
        const quantity = Math.min(it.quantity, available);
        const problem = available === 0 ? "out_of_stock" : quantity < it.quantity ? "limited" : null;

        const gid = String(shop._id);
        if (!groups.has(gid)) groups.set(gid, { shop, lines: [] });
        groups.get(gid).lines.push({
            key: it.key,
            productId: String(product._id),
            variantId: variant?.key ?? null,
            name: product.name,
            image: variant?.color?.image ?? product.images?.[0] ?? null,
            variant: variant
                ? { color: variant.color?.label ?? null, hex: variant.color?.hex ?? null, size: variant.size ?? null }
                : null,
            prix: product.prix,
            prixold: product.prixold ?? null,
            quantity,
            requested: it.quantity,
            available,
            problem,
            lineTotal: fromMinor(toMinor(product.prix, cur) * quantity, cur),
        });
    }

    const result = [...groups.values()].map(({ shop, lines }) => {
        const cur = shop.currency ?? BASE_CURRENCY;
        const zone = shop.zones?.find((z) => z.countries.includes(country)) ?? null;
        const international = shop.country !== country;
        const valid = lines.filter((l) => l.problem !== "out_of_stock");

        const subtotalC = valid.reduce((s, l) => s + toMinor(l.prix, cur) * l.quantity, 0);
        const free = zone?.freeAbove != null && subtotalC >= toMinor(zone.freeAbove, cur);
        const shippingC = zone && valid.length > 0 && !free ? toMinor(zone.fee ?? 0, cur) : 0;
        const savingsC = valid.reduce(
            (s, l) => s + (l.prixold && l.prixold > l.prix ? (toMinor(l.prixold, cur) - toMinor(l.prix, cur)) * l.quantity : 0),
            0
        );

        const payments = zone ? zone.payments.filter((p) => !(international && p === PAYMENTS.COD)) : [];
        const hasDays = zone?.days?.length === 2;

        return {
            shop: { id: String(shop._id), name: shop.name, logo: shop.logo ?? null, country: shop.country, rating: shop.rating },
            currency: cur,
            deliverable: !!zone,
            international,
            zone: zone
                ? {
                    fee: zone.fee,
                    freeAbove: zone.freeAbove ?? null,
                    days: zone.days,
                    delay: hasDays ? `${zone.days[0]}-${zone.days[1]} jours` : "",
                }
                : null,
            payments,
            estimatedDelivery: zone && hasDays && valid.length ? new Date(Date.now() + zone.days[1] * DAY).toISOString() : null,
            lines,
            subtotal: fromMinor(subtotalC, cur),
            shipping: fromMinor(shippingC, cur),
            total: fromMinor(subtotalC + shippingC, cur),
            savings: fromMinor(savingsC, cur),
            ready: !!zone && valid.length > 0 && payments.length > 0,
        };
    });

    // Totaux par devise : on n'additionne jamais deux devises différentes
    const sums = [];
    for (const g of result) {
        let t = sums.find((x) => x.currency === g.currency);
        if (!t) sums.push((t = { currency: g.currency, subtotalC: 0, shippingC: 0, savingsC: 0 }));
        t.subtotalC += toMinor(g.subtotal, g.currency);
        t.shippingC += toMinor(g.shipping, g.currency);
        t.savingsC += toMinor(g.savings, g.currency);
    }
    const byCurrency = sums.map((t) => ({
        currency: t.currency,
        subtotal: fromMinor(t.subtotalC, t.currency),
        shipping: fromMinor(t.shippingC, t.currency),
        total: fromMinor(t.subtotalC + t.shippingC, t.currency),
        savings: fromMinor(t.savingsC, t.currency),
    }));

    // Compatibilité : une seule somme quand toutes les boutiques facturent dans la même devise
    const single =
        byCurrency.length <= 1
            ? byCurrency[0] ?? { currency: BASE_CURRENCY, subtotal: 0, shipping: 0, total: 0, savings: 0 }
            : null;

    const validLines = result.flatMap((g) => g.lines.filter((l) => l.problem !== "out_of_stock"));

    return {
        country,
        groups: result,
        unavailable,
        totals: {
            items: validLines.reduce((s, l) => s + l.quantity, 0),
            byCurrency,
            currency: single?.currency ?? null,
            subtotal: single?.subtotal ?? null,
            shipping: single?.shipping ?? null,
            total: single?.total ?? null,
            savings: single?.savings ?? null,
        },
        canCheckout:
            result.length > 0 &&
            unavailable.length === 0 &&
            result.every((g) => g.ready && g.lines.every((l) => l.problem === null)),
    };
}

module.exports = { priceCart };