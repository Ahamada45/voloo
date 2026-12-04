import { useState } from "react";
import { View, TextInput, Pressable, Text } from "react-native";
import { Eye, EyeOff } from "lucide-react-native";
import { MAINS } from "@/constant/main";
import { COLORS } from "@/constant/theme";

export default function Input({
    icon: Icon,
    secure = false,
    error,
    style,
    searchStyle,
    RightIcon,
    ...props
}) {
    const [hidden, setHidden] = useState(secure);
    const [focused, setFocused] = useState(false);

    return (
        <View style={style}>
            <View style={[MAINS.search, searchStyle, !!error && MAINS.formFieldError]}>
                {!!Icon && <Icon size={20} color={COLORS.secondary} />}
                <TextInput
                    style={MAINS.input}
                    placeholderTextColor={COLORS.secondary}
                    secureTextEntry={hidden}
                    onFocus={() => setFocused(true)}
                    onBlur={() => setFocused(false)}
                    {...props}
                />
                {secure && (
                    <Pressable hitSlop={10} onPress={() => setHidden((h) => !h)}>
                        {hidden ? <EyeOff size={20} color={COLORS.secondary} /> : <Eye size={20} color={COLORS.secondary} />}
                    </Pressable>
                )}
                {RightIcon && <RightIcon size={18} color={COLORS.secondary} />}
            </View>
            {!!error && <Text style={MAINS.formError}>{error}</Text>}
        </View>
    );
}