import { View, Text, Image, Pressable } from "react-native";
import { MAINS } from "@/constant/main";
import { Camera } from "lucide-react-native";
import { COLORS } from "@/constant/theme";

const initials = (name = "") =>
    name.trim().split(/\s+/).slice(0, 2).map((w) => w[0]?.toUpperCase() ?? "").join("");

export default function Avatar({ name, uri, size = 64 }) {
    const box = { width: size, height: size, borderRadius: size / 2 };
    if (uri) return <Image source={{ uri }} style={box} />;
    return (
        <View style={[MAINS.profileAvatar, box]}>
            <Text style={[MAINS.labelActive, { fontSize: size * 0.36 }]}>{initials(name) || "?"}</Text>
            <Pressable style={MAINS.camera}>
                <Camera size={16} color={COLORS.secondary} />
            </Pressable>
        </View>
    );
}