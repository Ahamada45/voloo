import { API, toQuery } from "@/services/api";

export async function fetchInvites() {
    const { invites } = await API("/courier/invites");
    return invites;
}

export const acceptInvite = (id) => API(`/courier/invites/${id}/accept`, { method: "POST" });
export const declineInvite = (id) => API(`/courier/invites/${id}/decline`, { method: "POST" });

export const fetchCourierParcels = ({ page = 1, status } = {}) =>
    API(`/courier/parcels${toQuery({ page, limit: 20, status })}`);

export async function fetchCourierParcel(id) {
    const { parcel } = await API(`/courier/parcels/${id}`);
    return parcel;
}

export async function setCourierStatus(id, status) {
    const { parcel } = await API(`/courier/parcels/${id}/status`, { method: "PATCH", body: { status } });
    return parcel;
}

export async function confirmCourierDelivery(id, code) {
    const { parcel } = await API(`/courier/parcels/${id}/confirm`, { method: "POST", body: { code } });
    return parcel;
}