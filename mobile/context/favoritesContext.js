import { createContext, useCallback, useContext, useMemo, useState } from "react";
import { usePersistedState } from "@/hooks/usePersistedState";

const FavoritesContext = createContext({ ids: [], toggle: () => { }, isFavorite: () => false });

export function FavoritesProvider({ children }) {
    const [ids, setIds] = usePersistedState("voloo.favorites", []);

    const toggle = useCallback((id) => {
        setIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
    }, []);

    const value = useMemo(
        () => ({ ids, toggle, isFavorite: (id) => ids.includes(id) }),
        [ids, toggle]
    );

    return <FavoritesContext.Provider value={value}>
        {children}
    </FavoritesContext.Provider>
}

export const useFavorites = () => useContext(FavoritesContext);