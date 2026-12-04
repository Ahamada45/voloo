import { Children, cloneElement } from "react";
import { View, Text } from "react-native";
import { MAINS } from "@/constant/main";

export default function MenuGroup({ title, children }) {
    const items = Children.toArray(children).filter(Boolean);
    return (
        <View>
            {!!title && <Text style={MAINS.h3}>{title}</Text>}
            <View style={MAINS.menuGroup}>
                {items.map((child, i) => cloneElement(child, { border: i < items.length - 1 }))}
            </View>
        </View>
    );
}