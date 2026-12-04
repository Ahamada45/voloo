import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import * as service from "@/services/orders";
import { useAuth } from "@/context/authContext";

const OrderContext = createContext({
    orders: [], loading: false,
    refresh: async () => { }, load: async () => null, getOrder: () => null,
    addOrder: () => { }, cancel: async () => null, pay: async () => null,
});

export function OrderProvider({ children }) {
    const { user } = useAuth();
    const uid = user?.id ?? null;
    const [byId, setById] = useState({});
    const [ids, setIds] = useState([]);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        setById({});
        setIds([]);
    }, [uid]);

    const put = useCallback((list) => {
        setById((prev) => {
            const next = { ...prev };
            list.forEach((o) => { next[o.id] = o; });
            return next;
        });
    }, []);

    const refresh = useCallback(async () => {
        if (!uid) return;
        setLoading(true);
        try {
            const list = await service.fetchOrders(1);
            put(list);
            setIds(list.map((o) => o.id));
        } finally {
            setLoading(false);
        }
    }, [uid, put]);

    const load = useCallback(async (id) => {
        const order = await service.fetchOrder(id);
        put([order]);
        return order;
    }, [put]);

    const addOrder = useCallback((order) => {
        put([order]);
        setIds((prev) => [order.id, ...prev.filter((x) => x !== order.id)]);
    }, [put]);

    const cancel = useCallback(async (orderId, subOrderId = null) => {
        const order = await service.cancelOrder(orderId, subOrderId);
        put([order]);
        return order;
    }, [put]);

    const pay = useCallback(async (orderId) => {
        const order = await service.payOrder(orderId);
        put([order]);
        return order;
    }, [put]);

    const value = useMemo(
        () => ({
            orders: ids.map((id) => byId[id]).filter(Boolean),
            loading, refresh, load, addOrder, cancel, pay,
            getOrder: (id) => byId[id] ?? null,
        }),
        [ids, byId, loading, refresh, load, addOrder, cancel, pay]
    );

    return <OrderContext.Provider value={value}>{children}</OrderContext.Provider>;
}

export const useOrders = () => useContext(OrderContext);