import { View, Text, Pressable } from "react-native";
import { ShoppingBag, Store, Trash2 } from "lucide-react-native";
import { MAINS } from "@/constant/main";
import { COLORS } from "@/constant/theme";
import LoadingImage from "@/components/ui/loadingImage";
import QuantityStepper from "@/components/ui/quantityStepper";
import { formatPrix } from "@/utils/format";
import { getStock, getThumb } from "@/utils/product";

export default function CartLine({ item, onPress, onChangeQuantity }) {
    const { product, variant, quantity } = item;
    const meta = [variant?.color?.label, variant?.size].filter(Boolean).join(" - ");

    return (
        <Pressable style={MAINS.cartLine} onPress={() => onPress?.(product)}>
            <LoadingImage
                source={getThumb(product, variant)}
                style={MAINS.cartThumb}
                fallback={
                    <View style={[MAINS.cartThumb, MAINS.boxIcon]}>
                        <ShoppingBag size={24} color={COLORS.muted} />
                    </View>
                }
            />
            <Pressable
                style={[
                    MAINS.heartButton,
                    {
                        backgroundColor: COLORS.gray,
                        width: 34,
                        height: 34,
                    }]}
                hitSlop={8}
                onPress={() => onChangeQuantity?.(0)}
            >
                <Trash2 size={16} style={MAINS.icon} />
            </Pressable>
            <View style={MAINS.cartLineInfo}>
                <Text style={[MAINS.small, { width: 220 }]} numberOfLines={2}>{product.name}</Text>
                {!!meta && (
                    <View style={MAINS.cartMetaRow}>
                        {!!variant?.color && <View style={[MAINS.cartDot, { backgroundColor: variant.color.hex }]} />}
                        <Text style={MAINS.label}>{meta}</Text>
                    </View>
                )}
                <View style={[MAINS.prixRow, MAINS.gap]}>
                    <Text style={MAINS.small}>
                        {formatPrix(product.prix * quantity, product.shop?.currency)}
                    </Text>
                    {!!product.prixold && <Text style={[MAINS.prixold, { fontSize: 14 }]}>
                        {formatPrix(product.prixold, product.shop?.currency)}
                    </Text>}
                </View>
                <View style={MAINS.row}>
                    <View style={[MAINS.cartMetaRow, { backgroundColor: COLORS.light, flexShrink: 1 }]}>
                        <Store size={16} color={COLORS.orange} />
                        <Text style={[MAINS.label, { color: COLORS.orange }]} numberOfLines={1}>
                            {product.shop?.name ?? "VOLOO"}
                        </Text>
                    </View>
                    <QuantityStepper
                        value={quantity}
                        max={getStock(product, variant)}
                        onChange={onChangeQuantity}
                        btnStyle={MAINS.qteCart}
                        iconSize={16}
                        styleQte={MAINS.small}
                        colorIcon={COLORS.dark}
                    />
                </View>
            </View>
        </Pressable>
    );
}