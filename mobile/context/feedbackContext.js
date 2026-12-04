import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { Animated, Modal, Pressable, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { CheckCircle2, Info, X, XCircle } from "lucide-react-native";
import { MAINS } from "@/constant/main";
import Button from "@/components/ui/button";
import { COLORS } from "@/constant/theme";

const FeedbackContext = createContext({
    toast: { success: () => { }, error: () => { }, info: () => { } },
    confirm: async () => false,
});

const ICONS = { success: CheckCircle2, error: XCircle, info: Info };
const BGS = { success: COLORS.green, error: COLORS.badge, info: COLORS.primary };

export function FeedbackProvider({ children }) {
    const insets = useSafeAreaInsets();

    // ---------- TOAST ----------
    const [toastData, setToastData] = useState(null);
    const anim = useRef(new Animated.Value(0)).current;
    const timer = useRef(null);

    const show = useCallback((type, message) => {
        clearTimeout(timer.current);
        setToastData({ type, message });
        Animated.timing(anim, { toValue: 1, duration: 180, useNativeDriver: true }).start();
        timer.current = setTimeout(() => {
            Animated.timing(anim, { toValue: 0, duration: 180, useNativeDriver: true })
                .start(({ finished }) => finished && setToastData(null));
        }, 3000);
    }, [anim]);

    useEffect(() => () => {
        clearTimeout(timer.current);
    }, []);

    const toast = useMemo(() => ({
        success: (m) => show("success", m),
        error: (m) => show("error", m),
        info: (m) => show("info", m),
    }), [show]);

    // ---------- CONFIRMATION ----------
    const [dialog, setDialog] = useState(null);
    const resolver = useRef(null);

    const confirm = useCallback((options = {}) => new Promise((resolve) => {
        resolver.current?.(false);
        resolver.current = resolve;
        setDialog({
            title: "Confirmation",
            message: "",
            confirmLabel: "Confirmer",
            // cancelLabel: "Annuler",
            destructive: false,
            ...options,
        });
    }), []);

    const close = useCallback((result) => {
        resolver.current?.(result);
        resolver.current = null;
        setDialog(null);
    }, []);

    const value = useMemo(() => ({ toast, confirm }), [toast, confirm]);
    const Icon = toastData ? ICONS[toastData.type] : null;

    return (
        <FeedbackContext.Provider value={value}>
            <View style={{ flex: 1 }}>
                {children}

                {!!toastData && (
                    <Animated.View
                        pointerEvents="none"
                        style={[
                            MAINS.toast,
                            {
                                top: insets.top + 8,
                                backgroundColor: BGS[toastData.type],
                                opacity: anim,
                                transform: [{ translateY: anim.interpolate({ inputRange: [0, 1], outputRange: [-16, 0] }) }],
                            },
                        ]}
                    >
                        <Icon size={20} color={COLORS.white} />
                        <Text style={MAINS.toastText}>{toastData.message}</Text>
                    </Animated.View>
                )}
            </View>

            <Modal transparent statusBarTranslucent animationType="fade" visible={!!dialog} onRequestClose={() => close(false)}>
                <Pressable style={MAINS.dialogBackdrop} onPress={() => close(false)}>
                    <Pressable onPress={() => { }} style={MAINS.dialogCard}>
                        <View style={MAINS.dialogHead}>
                            <Text style={MAINS.dialogTitle}>{dialog?.title ?? "Confirmation"}</Text>
                            <Pressable style={[
                                MAINS.heartButton, {
                                    backgroundColor: COLORS.gray,
                                    top: -10,
                                    right: -10
                                }]}
                                hitSlop={10}
                                onPress={() => close(false)}
                            >
                                <X size={18} color={COLORS.dark} />
                            </Pressable>
                        </View>

                        {!!dialog?.message && <Text style={MAINS.dialogText}>{dialog.message}</Text>}

                        <View style={MAINS.dialogActions}>
                            {/* <Button
                                // title={dialog?.cancelLabel}
                                variant="outline"
                                style={MAINS.field}
                                onPress={() => close(false)}
                            /> */}
                            <Button
                                title={dialog?.confirmLabel || "Confirmer"}
                                variant={dialog?.destructive ? "danger" : "primary"}
                                style={MAINS.field}
                                onPress={() => close(true)}
                            />
                        </View>
                    </Pressable>
                </Pressable>
            </Modal>
        </FeedbackContext.Provider>
    );
}

export const useFeedback = () => useContext(FeedbackContext);
export const useToast = () => useContext(FeedbackContext).toast;
export const useConfirm = () => useContext(FeedbackContext).confirm;