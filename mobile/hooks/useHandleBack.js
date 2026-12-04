import { router } from "expo-router";

export function useHandleBack() {
    return () => {
        if (router.canGoBack()) {
            router.back();
        } else {
            router.replace("/");
        }
    }
}