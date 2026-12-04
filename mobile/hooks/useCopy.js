import * as Clipboard from "expo-clipboard";
import { useToast } from "@/context/feedbackContext";

export function useCopy() {
    const toast = useToast();
    return async (text, message = "Copié") => {
        await Clipboard.setStringAsync(String(text));
        toast.success(message);
    };
}