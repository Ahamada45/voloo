import { useCart } from "@/context/cartContext";
import { useFeedback } from "@/context/feedbackContext";
import { MESSAGES } from "@/constant/messages";

export function useCartActions() {
    const cart = useCart();
    const { toast, confirm } = useFeedback();
    const M = MESSAGES.cart;

    // AJOUT D'UN PRODUIT (QUANTITÉ 1)
    const addItem = (product, variant = null) => {
        cart.add(product, variant, 1);
        toast.success(M.updated);
    };

    // CHANGE LA QUANTITÉ 
    const changeQuantity = async (line, quantity, { askConfirm = true, silent = false } = {}) => {
        if (quantity <= 0) {
            if (askConfirm) {
                const ok = await confirm({
                    title: M.confirmRemove.title,
                    message: M.confirmRemove.message,
                    confirmLabel: M.confirmRemove.confirm,
                    destructive: true,
                });
                if (!ok) return;
            }
            cart.remove(line.key);
            toast.success(M.removed);
            return;
        }
        cart.setQuantity(line.key, quantity);
        if (!silent) toast.success(M.updated);
    };

    return { addItem, changeQuantity };
}