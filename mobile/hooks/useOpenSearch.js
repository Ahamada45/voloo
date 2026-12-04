import { useRouter } from "expo-router";

export function useOpenSearch() {
    const router = useRouter();
    return () => router.push("/search");
}