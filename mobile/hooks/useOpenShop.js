import { useCallback } from "react";
import { useRouter } from "expo-router";

export function useOpenShop() {
    const router = useRouter();
    return useCallback(
        (shop) => {
            const id = typeof shop === "string" ? shop : shop?.id;
            if (id) router.push(`/shop/${id}`);
        },
        [router]
    );
}