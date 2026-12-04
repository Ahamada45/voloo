import { API, toQuery } from "@/services/api";

export const newAttemptKey = () => `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 12)}`;

export async function createOrder({ address, groups, key }) {
    const items = groups.flatMap((g) =>
        g.items.map((it) => ({
            productId: it.product.id,
            ...(it.variant ? { variantId: it.variant.id } : {}),
            quantity: it.quantity,
        }))
    );
    const payments = Object.fromEntries(groups.map((g) => [g.shop.id, g.payment]));

    const { order } = await API("/orders", {
        method: "POST",
        body: { addressId: address.id, items, payments },
        headers: key ? { "Idempotency-Key": key } : {},
    });
    return order;
}

export const fetchOrders = async (page = 1) => (await API(`/orders${toQuery({ page, limit: 20 })}`)).items;
export const fetchOrder = async (id) => (await API(`/orders/${id}`)).order;

export const cancelOrder = async (id, subOrderId = null) =>
    (await API(`/orders/${id}/cancel`, { method: "POST", body: subOrderId ? { subOrderId } : {} })).order;

export const payOrder = async (id) => (await API(`/orders/${id}/pay`, { method: "POST" })).order;
export const fetchParcelCourier = async (orderId, parcelId) =>
    (await API(`/orders/${orderId}/parcels/${parcelId}/courier`)).courier;