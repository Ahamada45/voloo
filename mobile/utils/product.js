export const lineKey = (productId, variant) => (variant ? `${productId}:${variant.id}` : productId);

export function getColors(product) {
    const map = new Map();
    (product?.variants ?? []).forEach((v) => {
        if (v.color && !map.has(v.color.hex)) map.set(v.color.hex, v.color);
    });
    return [...map.values()];
}

export function getSizes(product) {
    return [...new Set((product?.variants ?? []).map((v) => v.size).filter(Boolean))];
}

export function findVariant(product, color, size) {
    if (!product?.variants?.length) return null;
    return (
        product.variants.find(
            (v) => (v.color?.hex ?? null) === (color ?? null) && (v.size ?? null) === (size ?? null)
        ) ?? null
    );
}

export function isAvailable(product, { color = null, size = null }) {
    return (product?.variants ?? []).some(
        (v) => (color == null || v.color?.hex === color) && (size == null || v.size === size)
    );
}

export const getThumb = (product, variant = null) =>
    variant?.color?.image ?? product?.images?.[0] ?? null;

export const getStock = (product, variant) => (variant ? variant.stock : product?.stock ?? 0);

export function hasStock(product, { color = null, size = null }) {
    return (product?.variants ?? []).some(
        (v) => v.stock > 0 && (color == null || v.color?.hex === color) && (size == null || v.size === size)
    );
}