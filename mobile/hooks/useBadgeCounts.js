import { useFavorites } from "@/context/favoritesContext";
import { useCart } from "@/context/cartContext";

export function useBadgeCounts() {
    const { ids } = useFavorites();
    const { count } = useCart();

    return { shopping: count, hearts: ids.length, notices: 8, messages: 4 };
}

// 0 OU MOINS = PAS DE BADGE, PLUS DE 9 = "9+"
export function formatBadge(count) {
    if (!count || count <= 0) return undefined;
    return count > 9 ? "9+" : String(count);
}