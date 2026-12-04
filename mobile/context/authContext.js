import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import * as authService from "@/services/auth";
import { loadToken, setUnauthorizedHandler } from "@/services/session";
import { useToast } from "@/context/feedbackContext";

const USER_KEY = "voloo.user";

const AuthContext = createContext({
    user: null,
    isLoggedIn: false,
    ready: true,
    login: async () => { },
    register: async () => { },
    logout: () => { },
    refresh: async () => { },
});

export function AuthProvider({ children }) {
    const toast = useToast();
    const [user, setUserState] = useState(null);
    const [ready, setReady] = useState(false);

    const setUser = useCallback((u) => {
        setUserState(u);
        if (u) AsyncStorage.setItem(USER_KEY, JSON.stringify(u)).catch(() => { });
        else AsyncStorage.removeItem(USER_KEY).catch(() => { });
    }, []);

    const login = useCallback(async (identifier, password) => {
        const u = await authService.login(identifier, password);
        setUser(u);
        return u;
    }, [setUser]);

    const register = useCallback(async (data) => {
        const u = await authService.register(data);
        setUser(u);
        return u;
    }, [setUser]);

    const logout = useCallback(() => {
        authService.logout();
        setUser(null);
    }, [setUser]);

    const refresh = useCallback(async () => {
        const fresh = await authService.fetchMe();
        setUser(fresh);
        return fresh;
    }, [setUser]);

    useEffect(() => {
        setUnauthorizedHandler(() => {
            logout();
            toast.info("Session expirée, veuillez vous reconnecter.");
        });
    }, [logout, toast]);

    useEffect(() => {
        let alive = true;
        (async () => {
            const token = await loadToken();
            if (!token) {
                AsyncStorage.removeItem(USER_KEY).catch(() => { });
                return;
            }
            try {
                const raw = await AsyncStorage.getItem(USER_KEY);
                if (raw && alive) setUserState(JSON.parse(raw));
            } catch { }

            if (alive) setReady(true);

            try {
                const fresh = await authService.fetchMe();
                if (alive) setUser(fresh);
            } catch { }
        })().finally(() => { if (alive) setReady(true); });
        return () => { alive = false; };
    }, [setUser]);

    const value = useMemo(
        () => ({ user, isLoggedIn: !!user, ready, login, register, logout, refresh }),
        [user, ready, login, register, logout, refresh]
    );
    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);