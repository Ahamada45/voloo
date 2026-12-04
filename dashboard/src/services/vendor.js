import { API } from "@/services/api";
import { toQuery } from "@/utils/query";


export const listParcels = (params) => API(`/vendor/parcels${toQuery(params)}`);

export async function advanceParcel(id, status, tracking) {
    const { parcel } = await API(`/vendor/parcels/${id}/status`, {
        method: "PATCH",
        body: { status, ...API(tracking && { tracking }) },
    });
    return parcel;
}

export async function cancelParcel(id, reason) {
    const { parcel } = await API(`/vendor/parcels/${id}/cancel`, {
        method: "POST",
        body: { reason }
    });
    return parcel;
}

export const listMyProducts = (params) => API(`/vendor/products${toQuery(params)}`);

export async function getMyProduct(id) {
    const { product } = await API(`/vendor/products/${id}`);
    return product;
}

export async function createProduct(data) {
    const { product } = await API("/vendor/products", { method: "POST", body: data });
    return product;
}

export async function updateProduct(id, data) {
    const { product } = await API(`/vendor/products/${id}`, { method: "PATCH", body: data });
    return product;
}

export async function submitProduct(id) {
    const { product } = await API(`/vendor/products/${id}/submit`, { method: "POST" });
    return product;
}

export const archiveProduct = (id) => API(`/vendor/products/${id}`, { method: "DELETE" });

export async function getMyShop() {
    const { shop } = await API("/vendor/shop");
    return shop;
}

export const listCouriers = () => API("/vendor/couriers");
export const inviteCourier = (phone) => API("/vendor/couriers/invite", { method: "POST", body: { phone } });
export const revokeInvite = (id) => API(`/vendor/couriers/invites/${id}`, { method: "DELETE" });
export const removeCourier = (id) => API(`/vendor/couriers/${id}`, { method: "DELETE" });

export async function assignCourier(parcelId, courierId) {
    const { parcel } = await API(`/vendor/parcels/${parcelId}/courier`, { method: "PATCH", body: { courierId } });
    return parcel;
}

