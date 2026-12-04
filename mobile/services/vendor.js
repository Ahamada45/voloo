import { API, toQuery } from "@/services/api";

export async function getMyShop() {
    const { shop } = await API("/vendor/shop");
    return shop;
}

export async function updateMyShop(data) {
    const { shop } = await API("/vendor/shop", { method: "PATCH", body: data });
    return shop;
}