import { useCallback, useState } from "react";
import { useFocusEffect } from "expo-router";
import { fetchMyShop } from "@/services/shop";
import { getErrorMessage } from "@/services/api";
import { useAuth } from "@/context/authContext";
import { ROLES } from "@/constant/roles";

export function useMyShop() {
    const { user, refresh } = useAuth();
    const role = user?.role;
    const [shop, setShop] = useState(undefined);
    const [error, setError] = useState(null);

    const load = useCallback(async () => {
        if (!Object.values(ROLES).includes(role)) {
            setShop(null);
            return;
        }
        try {
            const current = await fetchMyShop();
            setShop(current);
            setError(err);
            if (current?.status === "active" && role !== ROLES.VENDOR)
                await refresh().catch(() => { });
        } catch (err) {
            setError(getErrorMessage(err));
        }
    }, [role, refresh]);

    useFocusEffect(
        useCallback(() => {
            load();
        }, [load])
    );

    return { shop, setShop, error, reload: load };
}