import { View, Text, Pressable, FlatList } from "react-native";
import { useReducer, useState } from "react";
import { CATEGORIES } from "@/constant/categoryes";
import { MAINS } from "@/constant/main";
import { COLORS } from "../../constant/theme";

export default function Categories({ data = CATEGORIES, onPressItem }) {
    const router = useReducer();
    const [activeId, setActiveId] = useState(null);

    // ACTIVE BUTTOM
    const handlePress = (id) => {
        const next = id === activeId ? null : id;
        setActiveId(next);
        onPressItem?.(next);
    }

    return (
        <View style={MAINS.gap}>
            <View style={MAINS.head}>
                <Text style={MAINS.h1}>Catégories</Text>
                <Pressable hitSlop={8}>
                    <Text style={MAINS.all}>Voir tout</Text>
                </Pressable>
            </View>

            <FlatList
                data={data}
                keyExtractor={(item) => item.id}
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={MAINS.list}
                renderItem={({ item: { icon: Icon, label, id } }) => {
                    const active = id === activeId;
                    return (
                        <Pressable
                            style={MAINS.item}
                            onPress={() => handlePress(id)}
                        >
                            <View
                                style={[MAINS.circle, active && MAINS.circleActive]}
                            >
                                <Icon size={26} color={active ? COLORS.orange : COLORS.dark} />
                            </View>
                            <Text style={[MAINS.label, active && MAINS.labelActive]} numberOfLines={1}>
                                {label}
                            </Text>
                        </Pressable>
                    )
                }}
            />
        </View>
    )
}