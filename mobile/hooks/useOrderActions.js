import { useRouter } from "expo-router";
import { MESSAGES } from "@/constant/messages";
import { useCart } from "@/context/cartContext";
import { useConfirm, useToast } from "@/context/feedbackContext";
import { useOrders } from "@/context/orderContext";
import { fetchProduct } from "@/services/products";
import { subKey } from "@/utils/orders";

export function useOrderActions() {
    const router = useRouter();
    const toast = useToast();
    const confirm = useConfirm();
    const cart = useCart();
    const { cancel: cancelOnServer } = useOrders();
    const M = MESSAGES.orders;

    const cancel = async (order, sub = null) => {
        const T = sub && order.subOrders.length > 1 ? M.cancelParcelConfirm : M.cancelConfirm;
        const ok = await confirm({ title: T.title, message: T.message, confirmLabel: T.confirm, destructive: true });
        if (!ok) return;
        try {
            await cancelOnServer(order.id, sub ? sub.id : null);
            toast.success(M.cancelled);
        } catch (err) {
            toast.error(err.message);
        }
    };

    //REMET LES ARTICLES DANS LE PANIER
    const reorder = async (sub) => {
        const products = await Promise.all(sub.items.map((i) => fetchProduct(i.productId)));
        let added = 0;
        sub.items.forEach((item, idx) => {
            const product = products[idx];
            if (!product) return;
            const variant = item.variant ? product.variants?.find((v) => v.id === item.variant.id) ?? null : null;
            cart.add(product, variant, item.quantity);
            added += 1;
        });
        if (added) {
            toast.success(M.reordered);
            router.navigate("/cart");
        } else {
            toast.error(M.reorderFailed);
        }
    };

    const pay = (order) => router.push({ pathname: "/payment", params: { id: order.id } });
    const soon = () => toast.info(MESSAGES.auth.soon);

    return { cancel, reorder, pay, soon };
}