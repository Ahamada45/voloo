import { API, toQuery } from "@/services/api";

export async function fetchMyShop() {
    const { shop } = await API("/shop-request");
    return shop;
};

export async function submitShopRequest(data) {
    const { shop, message } = await API("/shop-request", { method: "POST", body: data });
    return { shop, message };
};

export async function updateMyShop(data) {
    const { shop } = await API("/vendor/shop", { method: "PATCH", body: data });
    return shop;
};

export async function fetchShop(id) {
    const { shop } = await API(`/shops/${id}`, { auth: false });
    return shop;
}

export const fetchShopProducts = ({ shopId, page = 1, search = "" }) =>
    API(`/products${toQuery({ shop: shopId, page, limit: 12, search })}`, { auth: false });