import { API, toQuery } from "@/services/api";

export async function fetchProducts(page = 1, category = null, limit = 8, search = null) {
    const data = await API(`/products${toQuery({ page, limit, category, search })}`, { auth: false });
    return data.items;
}

export async function fetchProduct(id) {
    try {
        const { product } = await API(`/products/${id}`, { auth: false });
        return product;
    } catch (err) {
        if (err.status === 404) return null;
        throw err;
    }
}

export async function fetchProductsByIds(ids) {
    if (!ids.length) return [];
    const data = await API(`/products${toQuery({ ids: ids.join(","), limit: 50 })}`, { auth: false });
    return data.items;
}

export async function fetchCategories() {
    const data = await API("/categories", { auth: false });
    return data.categories;
}