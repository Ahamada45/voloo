import { Text, View } from "react-native";
import { MAINS } from "@/constant/main";
import { TONES } from "@/constant/orderStatus";

export default function StatusPill({ tone, label }) {
    const t = TONES[tone] ?? TONES.neutral;
    return (
        <View style={[MAINS.ordPill, { backgroundColor: t.bg }]}>
            <Text style={[MAINS.ordPillText, { color: t.fg }]}>{label}</Text>
        </View>
    );
}