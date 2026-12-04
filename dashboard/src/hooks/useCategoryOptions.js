import { useEffect, useState } from "react";
import { API } from "@/services/api";

let cache = null;

export function useCategoryOptions() {
    const [options, setOptions] = useState(cache ?? []);

    useEffect(() => {
        if (cache) return;
        let alive = true;
        API("/categories", { auth: false })
            .then(({ categories }) => {
                cache = categories.map((c) => ({ value: c.id, label: c.label }));
                if (alive) setOptions(cache);
            })
            .catch(() => { });
        return () => {
            alive = false;
        };
    }, []);

    return options;
}