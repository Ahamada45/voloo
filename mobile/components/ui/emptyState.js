import { View, Text } from "react-native";
import { MAINS } from "@/constant/main";
import { COLORS } from "@/constant/theme";
import Button from "@/components/ui/button";

export default function EmptyState({
    icon: Icon,
    title,
    text,
    actionLabel,
    onAction,
    style,
    styleEmpty
}) {
    return (
        <View style={[MAINS.emptyBox, style]}>
            {!!Icon && (
                <View style={[MAINS.emptyCircle, styleEmpty]}>
                    <Icon size={36} color={COLORS.secondary} />
                </View>
            )}
            {!!title && <Text style={MAINS.h1}>{title}</Text>}
            {!!text && <Text style={MAINS.emptyText}>{text}</Text>}
            {!!actionLabel && (
                <Button
                    title={actionLabel}
                    onPress={onAction}
                />
            )}
        </View>
    );
}