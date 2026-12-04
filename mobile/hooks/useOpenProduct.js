import { useRouter } from "expo-router";

export function useOpenProduct() {
    const router = useRouter();
    return (product) => router.push(`/product/${product.id}`);
}