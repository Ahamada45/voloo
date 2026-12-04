import { createContext, useCallback, useContext, useMemo } from "react";
import { lineKey, getStock } from "@/utils/product";
import { usePersistedState } from "@/hooks/usePersistedState";
import { sumByCurrency } from "@/utils/money";

const CartContext = createContext({
    items: [],
    count: 0,
    total: 0,
    add: () => { },
    remove: () => { },
    setQuantity: () => { },
    getQuantity: () => 0,
    clear: () => { },
});

export function CartProvider({ children }) {
    const [items, setItems] = usePersistedState("voloo.cart", []);

    const add = useCallback((product, variant = null, quantity = 1) => {
        const key = lineKey(product.id, variant);
        const stock = getStock(product, variant);
        setItems((prev) => {
            const found = prev.find((i) => i.key === key);
            if (found) {
                return prev.map((i) =>
                    i.key === key ? { ...i, quantity: Math.min(i.quantity + quantity, stock) } : i
                );
            }
            return [...prev, { key, product, variant, quantity: Math.min(quantity, stock) }];
        });
    }, []);

    const remove = useCallback((key) => {
        setItems((prev) => prev.filter((i) => i.key !== key));
    }, []);

    const setQuantity = useCallback((key, quantity) => {
        setItems((prev) =>
            quantity <= 0
                ? prev.filter((i) => i.key !== key)
                : prev.map((i) =>
                    i.key === key
                        ? { ...i, quantity: Math.min(quantity, getStock(i.product, i.variant)) }
                        : i
                )
        );
    }, []);

    const clear = useCallback(() => setItems([]), []);

    const value = useMemo(() => {
        const totals = sumByCurrency(items, (i) => i.product.shop?.currency, (i) => i.product.prix * i.quantity);
        return {
            items,
            add,
            remove,
            setQuantity,
            clear,
            getQuantity: (key) => items.find((i) => i.key === key)?.quantity ?? 0,
            count: items.reduce((sum, i) => sum + i.quantity, 0),
            totals,
            total: totals.length <= 1 ? totals[0]?.amount ?? 0 : null,
        };
    }, [items, add, remove, setQuantity, clear]);

    return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export const useCart = () => useContext(CartContext);