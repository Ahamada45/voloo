import { useEffect, useRef, useState } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";

export function usePersistedState(key, initial) {
    const [value, setValue] = useState(initial);
    const [ready, setReady] = useState(false);
    const loaded = useRef(false);

    useEffect(() => {
        let alive = true;
        AsyncStorage.getItem(key)
            .then((raw) => {
                if (alive && raw) {
                    try { setValue(JSON.parse(raw)); } catch { }
                }
            })
            .catch(() => { })
            .finally(() => {
                loaded.current = true;
                if (alive) setReady(true);
            });
        return () => { alive = false; };
    }, [key]);

    useEffect(() => {
        if (!loaded.current) return;
        AsyncStorage.setItem(key, JSON.stringify(value)).catch(() => { });
    }, [key, value, ready]);

    return [value, setValue, ready];
}