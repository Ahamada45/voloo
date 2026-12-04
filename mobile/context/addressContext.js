import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import * as service from "@/services/addresses";
import { useAuth } from "@/context/authContext";

const AddressContext = createContext({
    addresses: [],
    defaultAddress: null,
    loading: false,
    refresh: async () => { },
    add: async () => null,
    update: async () => null,
    remove: async () => { },
    setDefault: async () => null,
});

export function AddressProvider({ children }) {
    const { user } = useAuth();
    const uid = user?.id ?? null;
    const [addresses, setAddresses] = useState([]);
    const [loading, setLoading] = useState(false);

    const refresh = useCallback(async () => {
        if (!uid) {
            setAddresses([]);
            return;
        }
        setLoading(true);
        try {
            setAddresses(await service.listAddresses());
        } catch {
        } finally {
            setLoading(false);
        }
    }, [uid]);

    useEffect(() => { refresh(); }, [refresh]);

    const run = (fn) => async (...args) => {
        const result = await fn(...args);
        await refresh();
        return result;
    };

    const value = useMemo(
        () => ({
            addresses,
            defaultAddress: addresses.find((a) => a.isDefault) ?? addresses[0] ?? null,
            loading,
            refresh,
            add: run(service.createAddress),
            update: run(service.updateAddress),
            remove: run(service.deleteAddress),
            setDefault: run(service.setDefaultAddress),
        }),
        [addresses, loading, refresh]
    );

    return <AddressContext.Provider value={value}>{children}</AddressContext.Provider>;
}

export const useAddresses = () => useContext(AddressContext);