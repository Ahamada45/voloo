import { useRouter } from "expo-router";

export function useOpenCart() {
    const router = useRouter();
    return () => router.push("/cart");
}