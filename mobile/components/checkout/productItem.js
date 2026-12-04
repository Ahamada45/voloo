import { Pressable, Text, View } from "react-native";
import { ShoppingBag } from "lucide-react-native";
import { MAINS } from "@/constant/main";
import { COLORS } from "@/constant/theme";
import LoadingImage from "@/components/ui/loadingImage";
import { formatPrix } from "@/utils/format";
import { getThumb } from "@/utils/product";

export default function ProductItem({ item, onPress }) {
    const { product, variant, quantity } = item;
    const meta = [variant?.color?.label, variant?.size].filter(Boolean).join(" · ");

    return (
        <View style={MAINS.prodItem}>
            <LoadingImage
                source={getThumb(product, variant)}
                style={MAINS.prodThumb}
                fallback={
                    <View style={[MAINS.prodThumb, MAINS.boxIcon]}>
                        <ShoppingBag size={18} color={COLORS.muted} />
                    </View>
                }
            />
            <View style={[MAINS.field, { gap: 2 }]}>
                <Pressable hitSlop={6} onPress={() => onPress?.(product)}>
                    <Text style={MAINS.label} numberOfLines={1}>{product.name}</Text>
                </Pressable>
                <Text style={MAINS.h4}>Qté : {quantity}{meta ? ` · ${meta}` : ""}</Text>
                <Text style={MAINS.h4}>
                    {formatPrix(product.prix * quantity, product.shop?.currency)}
                </Text>
            </View>
        </View>
    );
}