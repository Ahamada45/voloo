import { Pressable, Text, ActivityIndicator } from "react-native";
import { MAINS } from "@/constant/main";
import { COLORS } from "@/constant/theme";

export default function Button({
    title,
    onPress,
    disabled = false,
    loading = false,
    variant = "orange",
    icon: Icon = null,
    style,
    styleText
}) {
    const outline = variant === "outline";
    const danger = variant === "danger";
    const dark = variant === "dark";
    const blocked = disabled || loading;
    const textColor = outline ? COLORS.orange : COLORS.white;

    return (
        <Pressable
            onPress={onPress}
            disabled={blocked}
            style={[
                MAINS.btn,
                outline && MAINS.btnOutline,
                danger && MAINS.btnDanger,
                dark && MAINS.btnDark,
                blocked && MAINS.btnDisabled,
                style
            ]}
        >
            {loading ? (
                <ActivityIndicator color={textColor} />
            ) : (
                <>
                    {!!Icon && <Icon size={18} color={textColor} />}
                    <Text style={[MAINS.btnText, outline && MAINS.btnOutlineText, styleText]}>{title}</Text>
                </>
            )}
        </Pressable>
    );
}