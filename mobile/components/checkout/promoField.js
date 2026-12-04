import { useState } from "react";
import { Pressable, Text, TextInput, View } from "react-native";
import { Ticket } from "lucide-react-native";
import { MAINS } from "@/constant/main";
import { COLORS } from "@/constant/theme";

export default function PromoField({ onApply }) {
    const [code, setCode] = useState("");

    return (
        <View style={MAINS.promoBox}>
            <Ticket size={20} color={COLORS.secondary} />
            <TextInput
                style={[MAINS.input, { paddingVertical: 14 }]}
                placeholder="Entrez votre code ici"
                placeholderTextColor={COLORS.secondary}
                value={code}
                onChangeText={setCode}
                autoCapitalize="characters"
                autoCorrect={false}
            />
            <View style={MAINS.promoSep} />
            <Pressable
                style={MAINS.promoBtn}
                onPress={() => onApply?.(code.trim())
                }>
                <Text style={MAINS.h4}>Appliquer</Text>
            </Pressable>
        </View>
    );
}