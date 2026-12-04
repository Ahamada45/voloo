import { API } from "@/services/api";

export const fetchDeliveryCode = (orderId, parcelId) =>
    API(`/orders/${orderId}/parcels/${parcelId}/delivery-code`);