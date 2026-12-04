import { View, Text, useWindowDimensions, Pressable } from "react-native";
import { Heart, ShoppingBag } from "lucide-react-native";
import { MAINS } from "@/constant/main";
import { COLORS } from "@/constant/theme";
import LoadingImage from "@/components/ui/loadingImage";
import { formatPrix } from "@/utils/format";
import { getThumb } from "@/utils/product";

const PADDING = 16;
const GAP = 12;

export default function ProductCard({
  product,
  isFavorite,
  onToggleFavorite,
  onPress,
}) {
  const { width } = useWindowDimensions();
  const cardWidth = (width - PADDING * 2 - GAP) / 2;
  const { id, name, prix, prixold } = product;
  const currency = product.shop?.currency;
  const discount = prixold ? Math.round((1 - prix / prixold) * 100) : 0;

  return (
    <Pressable
      onPress={() => onPress?.(product)}
      style={[MAINS.productCard, { width: cardWidth }]}
    >
      <View style={MAINS.productImageBox}>
        <LoadingImage
          source={getThumb(product)}
          style={{ width: "100%", aspectRatio: 1 }}
          fallback={<ShoppingBag size={32} color={COLORS.muted} />}
        />

        {discount > 0 && (
          <View style={MAINS.discountTag}>
            <Text style={MAINS.discountText}>-{discount}%</Text>
          </View>
        )}

        <Pressable
          onPress={() => onToggleFavorite?.(id)}
          hitSlop={8}
          style={MAINS.heartButton}
        >
          <Heart
            size={18}
            color={isFavorite ? COLORS.orange : COLORS.dark}
            fill={isFavorite ? COLORS.orange : "none"}
          />
        </Pressable>
      </View>

      <View style={MAINS.productInfo}>
        <Text style={MAINS.productName} numberOfLines={2}>
          {name}
        </Text>
        <View style={MAINS.prixRow}>
          <Text style={MAINS.small}>{formatPrix(prix, currency)}</Text>
          {!!prixold && (
            <Text style={MAINS.prixold}>{formatPrix(prixold, currency)}</Text>
          )}
        </View>
      </View>
    </Pressable>
  );
}
