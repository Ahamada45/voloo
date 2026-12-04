import { useEffect, useState } from "react";
import { API } from "@/services/api";

let cache = null;

export function useCategoryNames() {
    const [names, setNames] = useState(cache ?? {});

    useEffect(() => {
        if (cache) return;
        let alive = true;
        API("/categories", { auth: false })
            .then(({ categories }) => {
                cache = Object.fromEntries(categories.map((c) => [c.id, c.label]));
                if (alive) setNames(cache);
            })
            .catch(() => { });
        return () => {
            alive = false;
        };
    }, []);

    return names;
}