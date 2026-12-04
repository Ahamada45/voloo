import { API } from "@/services/api";

const query = (params) => {
    const sp = new URLSearchParams();
    for (const [key, value] of Object.entries(params)) {
        if (value !== undefined && value !== "" && value !== "all") sp.set(key, value);
    }
    const s = sp.toString();
    return s ? `?${s}` : "";
};

//BOUTIQUE DU SERVER -> LIGNE DE LA LISTE
const toVendor = (s) => ({
    id: s.id,
    name: s.vendor?.name ?? "—",
    email: s.vendor?.email ?? "",
    phone: s.vendor?.phone ?? "",
    shop: s.name,
    description: s.description,
    type: s.type,
    country: s.countryName,
    status: s.status,
    statusReason: s.statusReason,
    rating: s.rating,
    zones: s.zones ?? [],
    createdAt: s.createdAt,
});

export async function setShopStatus(id, status, reason) {
    const { shop } = await API(`/admin/shops/${id}/status`, {
        method: "PATCH",
        body: { status, ...(reason && { reason }) },
    });
    return toVendor(shop);
}

export async function listShops(params) {
    const data = await API(`/admin/shops${query(params)}`);
    return { ...data, items: data.items.map(toVendor) };
}

export const createVendor = (data) => API("/admin/vendors",
    {
        method: "POST",
        body: data
    });

export const listAdminParcels = (params) => API(`/admin/orders${query(params)}`);

export const listCategories = async () => (await API("/admin/categories")).categories;
export const createCategory = (data) => API("/admin/categories", { method: "POST", body: data });
export const updateCategory = (id, data) => API(`/admin/categories/${id}`, { method: "PATCH", body: data });
export const deleteCategory = (id) => API(`/admin/categories/${id}`, { method: "DELETE" });

export const listAdminProducts = (params) => API(`/admin/products${query(params)}`);

export async function setProductStatus(id, status, reason) {
    const { product } = await API(`/admin/products/${id}/status`, {
        method: "PATCH",
        body: { status, ...(reason && { reason }) },
    });
    return product;
}