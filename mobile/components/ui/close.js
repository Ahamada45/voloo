import { View, Pressable } from "react-native";
import { MAINS } from "@/constant/main";
import { X } from "lucide-react-native";
import { COLORS } from "@/constant/theme";

export default function ButtonClose({ onPress, style }) {

    return (
        <View style={[MAINS.heartButton, style]}>
            <Pressable
                hitSlop={8}
                onPress={onPress}
            >
                <X size={20} color={COLORS.secondary} />
            </Pressable>
        </View>
    )
}