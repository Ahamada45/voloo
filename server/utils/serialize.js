require("module-alias/register");
const { getCountryName } = require("@/constant/countries");
const { PAYMENTS } = require("@/constant/payments");
const { ORDER_STATUS } = require("@/constant/status");
const { CURRENCIES, toMinor, fromMinor } = require("@/constant/currencies");

const delayText = (days) => (days?.length === 2 ? `${days[0]}-${days[1]} jours` : "");

const orderTotals = (o) => {
    const sums = new Map();
    for (const s of o.subOrders) {
        const cur = s.currency ?? o.currency;
        sums.set(cur, (sums.get(cur) ?? 0) + toMinor(s.total, cur));
    }
    return [...sums].map(([currency, minor]) => ({ currency, total: fromMinor(minor, currency) }));
};

const zoneDTO = (z) => ({
    countries: z.countries,
    countryNames: (z.countries ?? []).map((code) => getCountryName(code)),
    fee: z.fee,
    freeAbove: z.freeAbove ?? null,
    days: z.days,
    delay: delayText(z.days),
    payments: z.payments,
});

const shopDTO = (s) => s && {
    id: String(s._id),
    name: s.name,
    logo: s.logo ?? null,
    country: s.country,
    countryName: getCountryName(s.country),
    rating: s.rating,
    currency: s.currency ?? CURRENCIES.MAD,
    zones: (s.zones ?? []).map(zoneDTO),
};

// PAGE PUBLIQUE D'UNE BOUTIQUE 
const shopPageDTO = (s, productCount = 0) => ({
    ...shopDTO(s),
    description: s.description ?? "",
    coverImage: s.coverImage ?? null,
    type: s.type ?? "individual",
    verified: true,
    productCount,
    createdAt: s.createdAt,
});

// IDENTIFIER UNE CATEGORY PAR SON SLUG
const categoryDTO = (c) => ({ id: c.slug, label: c.label, icon: c.icon });

const productDTO = (p) => ({
    id: String(p._id),
    categoryId: p.category?.slug ?? null,
    shop: shopDTO(p.shop),
    name: p.name,
    description: p.description,
    prix: p.prix,
    prixold: p.prixold ?? null,
    images: p.images ?? [],
    stock: p.stock,
    discount: p.discount,
    variants: (p.variants ?? []).map((v) => ({
        id: v.key,
        color: v.color?.hex ? { label: v.color.label, hex: v.color.hex, image: v.color.image } : undefined,
        size: v.size || undefined,
        stock: v.stock,
    })),
    rating: p.rating,
});

// VUE VENDEUR / ADMIN 
const ownerShopDTO = (s) => {
    const zones = s.zones ?? [];
    const payments = s.payments?.length ? s.payments : [...new Set(zones.flatMap((z) => z.payments ?? []))];

    return {
        ...shopDTO(s),
        description: s.description ?? "",
        type: s.type ?? "individual",
        phone: s.phone ?? "",
        city: s.city ?? "",
        address: s.address ?? "",
        coverImage: s.coverImage ?? null,
        currency: s.currency ?? CURRENCIES.MAD,
        payments,
        setup: { zones: zones.length > 0, payments: payments.length > 0 },
        owner: String(s.owner?._id ?? s.owner),
        vendor: s.owner?.email ? { name: s.owner.name, email: s.owner.email, phone: s.owner.phone } : undefined,
        status: s.status,
        statusReason: s.statusReason ?? null,
        createdAt: s.createdAt,
    };
};

const ownerProductDTO = (p) => ({
    ...productDTO(p),
    status: p.status,
    rejectionReason: p.rejectionReason ?? null,
    createdAt: p.createdAt,
    updatedAt: p.updatedAt,
});

const addressDTO = (a) => ({
    id: String(a._id),
    label: a.label,
    name: a.name,
    country: a.country,
    phone: a.phone,
    city: a.city,
    street: a.street,
    postal: a.postal ?? "",
    isDefault: !!a.isDefault,
});

const orderDTO = (o) => ({
    id: String(o._id),
    number: o.number,
    createdAt: o.createdAt,
    currency: o.currency ?? null,
    total: o.total,
    totals: orderTotals(o),
    address: {
        name: o.address.name,
        phone: o.address.phone,
        country: o.address.country,
        city: o.address.city,
        street: o.address.street,
        details: o.address.details ?? "",
    },
    subOrders: o.subOrders.map((s) => ({
        id: String(s._id),
        shop: { id: String(s.shop), name: s.shopName },
        currency: s.currency ?? o.currency,
        items: s.items.map((i) => ({
            productId: String(i.product),
            name: i.name,
            image: i.image ?? null,
            prix: i.prix,
            quantity: i.quantity,
            variant: i.variantKey ? { id: i.variantKey, color: i.variant?.color ?? null, size: i.variant?.size ?? null } : null,
        })),
        subtotal: s.subtotal,
        shipping: s.shipping,
        total: s.total,
        payment: s.payment,
        status: s.status,
        paid: s.paid,
        refundStatus: s.refundStatus,
        estimatedDelivery: s.estimatedDelivery ?? null,
        expiresAt: s.expiresAt ?? null,
        tracking: s.tracking?.number ? { carrier: s.tracking.carrier, number: s.tracking.number } : null,
        returnUntil: s.returnUntil ?? null,
        history: (s.history ?? []).map((h) => ({ status: h.status, at: h.at })),
    })),
});

// VUE VENDEUR : LE MINIMUM UTILE POUR LIVRER
const vendorParcelDTO = (o, s) => ({
    id: String(s._id),
    orderId: String(o._id),
    orderNumber: o.number,
    createdAt: o.createdAt,
    currency: s.currency ?? o.currency,
    customer: { name: o.address.name, phone: o.address.phone },
    courier: s.courier ? String(s.courier) : null,
    address: {
        country: o.address.country,
        city: o.address.city,
        street: o.address.street,
        details: o.address.details ?? "",
    },
    items: s.items.map((i) => ({
        productId: String(i.product),
        name: i.name,
        image: i.image ?? null,
        prix: i.prix,
        quantity: i.quantity,
        variant: i.variantKey ? { id: i.variantKey, color: i.variant?.color ?? null, size: i.variant?.size ?? null } : null,
    })),
    subtotal: s.subtotal,
    shipping: s.shipping,
    total: s.total,
    payment: s.payment,
    status: s.status,
    paid: s.paid,
    toCollect: s.payment === PAYMENTS.COD && !s.paid && s.status !== ORDER_STATUS.CANCELLED ? s.total : 0,
    estimatedDelivery: s.estimatedDelivery ?? null,
    tracking: s.tracking?.number ? { carrier: s.tracking.carrier, number: s.tracking.number } : null,
    history: (s.history ?? []).map((h) => ({ status: h.status, at: h.at })),
});

const courierParcelDTO = (o, s, shop) => ({
    id: String(s._id),
    orderNumber: o.number,
    createdAt: o.createdAt,
    currency: s.currency ?? o.currency,
    status: s.status,
    shop: {
        id: String(s.shop),
        name: s.shopName,
        city: shop?.city ?? "",
        address: shop?.address ?? "",
        phone: shop?.phone ?? "",
    },
    customer: { name: o.address.name, phone: o.address.phone },
    address: {
        country: o.address.country,
        city: o.address.city,
        street: o.address.street,
        details: o.address.details ?? "",
    },
    items: s.items.map((i) => ({
        productId: String(i.product),
        name: i.name,
        image: i.image ?? null,
        quantity: i.quantity,
        variant: i.variantKey ? { id: i.variantKey, color: i.variant?.color ?? null, size: i.variant?.size ?? null } : null,
    })),
    payment: s.payment,
    paid: s.paid,
    toCollect: s.payment === PAYMENTS.COD && !s.paid && s.status !== ORDER_STATUS.CANCELLED ? s.total : 0,
});

module.exports = {
    productDTO, shopDTO, shopPageDTO,
    categoryDTO, ownerShopDTO,
    ownerProductDTO, addressDTO,
    orderDTO, vendorParcelDTO,
    courierParcelDTO
};