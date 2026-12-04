import { View, Text, Pressable, TextInput } from "react-native";
import { useState } from "react";
import { DEFAULT_COUNTRY } from "@/constant/countries";
import { MAINS } from "@/constant/main";
import { ChevronDown } from "lucide-react-native";
import { COLORS } from "@/constant/theme";

export default function PhoneInput({
    country = DEFAULT_COUNTRY,
    onPressCountry,
    locked = false,
    error,
    style,
    ...props
}) {

    const [focused, setFocused] = useState(false);

    return (
        <View style={style}>
            <View
                style={[MAINS.search, !!error && MAINS.formFieldError]}
            >
                <Pressable
                    style={[MAINS.qtyBox, { gap: 4 }]}
                    hitSlop={8}
                    onPress={onPressCountry}
                    disabled={locked}
                >
                    <Text style={MAINS.small}>
                        {country.code} {country.dial}
                    </Text>
                    {!locked && <ChevronDown size={16} color={COLORS.secondary} />}
                </Pressable>
                <View style={MAINS.separateur} />
                <TextInput
                    style={MAINS.input}
                    placeholder="Numéro de téléphone"
                    placeholderTextColor={COLORS.secondary}
                    keyboardType="phone-pad"
                    onFocus={() => setFocused(true)}
                    onBlur={() => setFocused(false)}
                    {...props}
                />
            </View>
            {!!error && <Text style={MAINS.formError}>{error}</Text>}
        </View>
    )
}