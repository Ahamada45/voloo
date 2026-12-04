import { View, Text, Pressable } from "react-native";
import { ChevronRight } from "lucide-react-native";
import { MAINS } from "@/constant/main";
import { COLORS } from "@/constant/theme";

export default function MenuItem({ icon: Icon, label, badge, value, onPress, danger = false, border = true }) {
    return (
        <Pressable style={[MAINS.menuItem, border && MAINS.menuItemBorder]} onPress={onPress}>
            <View style={[MAINS.menuIcon, danger && MAINS.menuIconDanger]}>
                <Icon size={18} color={danger ? "#DC2626" : COLORS.dark} />
                {!!badge && (
                    <View style={MAINS.badge}>
                        <Text style={MAINS.badgeText}>{badge}</Text>
                    </View>
                )}
            </View>
            <Text style={[MAINS.menuLabel, danger && MAINS.menuLabelDanger]}>{label}</Text>
            {!!value && <Text style={MAINS.h2}>{value}</Text>}
            {!danger && <ChevronRight size={18} color={COLORS.muted} />}
        </Pressable>
    );
}