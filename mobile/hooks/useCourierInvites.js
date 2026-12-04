import { useCallback, useState } from "react";
import { useFocusEffect } from "expo-router";
import { useAuth } from "@/context/authContext";
import { fetchInvites } from "@/services/courier";
import { ROLES } from "@/constant/roles";

const ROLES_WITH_INVITES = [ROLES.USER, ROLES.DELIVERY];

export function useCourierInvites() {
    const { user } = useAuth();
    const role = user?.role;
    const [invites, setInvites] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    const load = useCallback(async () => {
        if (!ROLES_WITH_INVITES.includes(role)) {
            setInvites([]);
            setLoading(false);
            return;
        }
        try {
            setInvites(await fetchInvites());
            setError(null);
        } catch (err) {
            setError(err);
        } finally {
            setLoading(false);
        }
    }, [role]);

    useFocusEffect(
        useCallback(() => {
            load();
        }, [load])
    );

    return { invites, count: invites.length, loading, error, reload: load };
}