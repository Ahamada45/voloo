import { Pressable, Text, View } from "react-native";
import { ShoppingBag } from "lucide-react-native";
import { MAINS } from "@/constant/main";
import { COLORS } from "@/constant/theme";
import LoadingImage from "@/components/ui/loadingImage";
import { formatPrix } from "@/utils/format";

export default function OrderItemRow({ item, currency, onPress }) {
    const meta = [item.variant?.color, item.variant?.size].filter(Boolean).join(" · ");
    return (
        <Pressable style={MAINS.ordItem} onPress={() => onPress?.({ id: item.productId })}>
            <LoadingImage
                source={item.image}
                style={MAINS.cartThumb}
                fallback={
                    <View style={[MAINS.cartThumb, MAINS.boxIcon]}>
                        <ShoppingBag size={18} color={COLORS.muted} />
                    </View>
                }
            />
            <View style={MAINS.field}>
                <Text style={MAINS.h4} numberOfLines={2}>{item.name}</Text>
                <Text style={MAINS.h4}>{meta ? `${meta} · ` : ""} Qté : {item.quantity}</Text>
            </View>
            <Text style={MAINS.h4}>{formatPrix(item.prix * item.quantity, currency)}</Text>
        </Pressable>
    );
}