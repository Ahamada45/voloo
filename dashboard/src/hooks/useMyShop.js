import { useCallback, useEffect, useState } from "react";
import { getMyShop } from "@/services/vendor";

export function useMyShop() {
    const [shop, setShop] = useState(undefined);
    const [error, setError] = useState("");

    const load = useCallback(async () => {
        try {
            setShop(await getMyShop());
            setError("");
        } catch (err) {
            setError(err.message);
        }
    }, []);

    useEffect(() => {
        load();
    }, [load]);

    return { shop, setShop, error, reload: load };
}