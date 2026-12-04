import { useCallback, useEffect, useMemo, useState } from "react";
import { AuthContext } from "@/context/auth-context";
import { clearToken, getToken } from "@/services/api";
import { fetchMe, loginRequest } from "@/services/auth";
import { ALLOWED_ROLES } from "@/constant/roles";

export default function AuthProvider({ children }) {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(() => !!getToken());

    // Au chargement : le serveur confirme le jeton et le rôle
    useEffect(() => {
        if (!getToken()) return;
        let active = true;
        fetchMe()
            .then((u) => {
                if (!active) return;
                if (ALLOWED_ROLES.includes(u.role)) setUser(u);
                else clearToken();
            })
            .catch(() => { })
            .finally(() => active && setLoading(false));
        return () => {
            active = false;
        };
    }, []);

    const login = useCallback(async (credentials) => {
        const u = await loginRequest(credentials);
        setUser(u);
        return u;
    }, []);

    const logout = useCallback(() => {
        clearToken();
        setUser(null);
    }, []);

    const value = useMemo(() => ({ user, loading, login, logout }), [user, loading, login, logout]);

    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}