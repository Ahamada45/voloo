import { useRouter } from "expo-router";
import { MESSAGES } from "@/constant/messages";
import { useAuth } from "@/context/authContext";
import { useToast } from "@/context/feedbackContext";

export function useStartCheckout() {
    const router = useRouter();
    const toast = useToast();
    const { user } = useAuth();

    return () => {
        if (!user) {
            toast.info(MESSAGES.order.needLogin);
            router.push("/login");
            return;
        }
        router.push("/checkout");
    };
}