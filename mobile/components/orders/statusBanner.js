import { Text, View } from "react-native";
import { MAINS } from "@/constant/main";
import { TONES } from "@/constant/orderStatus";
import { COLORS } from "@/constant/theme";

export default function StatusBanner({ tone, icon: Icon, title, text }) {
    const t = TONES[tone] ?? TONES.neutral;
    return (
        <View style={[MAINS.ordBanner, { backgroundColor: t.bg }]}>
            <View style={[MAINS.cercle, { backgroundColor: t.fg }]}>
                <Icon size={20} color={COLORS.white} />
            </View>
            <View style={MAINS.field}>
                <Text style={MAINS.h1}>{title}</Text>
                <Text style={MAINS.h6}>{text}</Text>
            </View>
        </View>
    );
}