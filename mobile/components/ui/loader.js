import { View, ActivityIndicator, Text } from "react-native";
import { COLORS } from "@/constant/theme";
import { MAINS } from "@/constant/main";

export default function Loader({ size = "small", label = "Chargement...", style }) {
    return (
        <View style={[MAINS.Indicator, style]}>
            <ActivityIndicator size={size} color={COLORS.muted} />
            {!!label && (
                <Text style={MAINS.h2}>{label}</Text>
            )}
        </View>
    );
}