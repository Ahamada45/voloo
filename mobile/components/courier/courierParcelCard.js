import { Pressable, Text, View } from "react-native";
import { ChevronRight, ShoppingBag } from "lucide-react-native";
import { MAINS } from "@/constant/main";
import { COLORS } from "@/constant/theme";
import { ORDER_STATUS } from "@/constant/orderStatus";
import LoadingImage from "@/components/ui/loadingImage";
import StatusPill from "@/components/orders/statusPill";
import { formatPrix } from "@/utils/format";

export default function CourierParcelCard({ parcel, onPress }) {
    const st = ORDER_STATUS[parcel.status];
    const first = parcel.items[0];
    const qty = parcel.items.reduce((n, i) => n + i.quantity, 0);

    return (
        <Pressable style={MAINS.addrCard} onPress={() => onPress(parcel)}>
            <View style={[MAINS.row, { marginBottom: 8 }]}>
                <Text style={MAINS.h4}>#{parcel.orderNumber}</Text>
                {!!st && <StatusPill tone={st.tone} label={st.label} />}
            </View>

            <View style={MAINS.btnRow}>
                <LoadingImage
                    source={first?.image}
                    style={MAINS.cartThumb}
                    fallback={
                        <View style={[MAINS.cartThumb, MAINS.boxIcon]}>
                            <ShoppingBag size={18} color={COLORS.muted} />
                        </View>
                    }
                />
                <View style={MAINS.field}>
                    <View style={MAINS.row}>
                        <View style={[MAINS.field, { marginRight: 8 }]}>
                            <Text style={MAINS.h4} numberOfLines={1}>{parcel.customer.name}</Text>
                            <Text style={MAINS.span} numberOfLines={1}>
                                {parcel.address.street}, {parcel.address.city}
                            </Text>
                        </View>
                        <ChevronRight size={18} color={COLORS.muted} />
                    </View>
                    <Text style={MAINS.span}>
                        {qty} article{qty > 1 ? "s" : ""} · {parcel.shop.name}
                    </Text>
                    {parcel.status === "preparing" && (
                        <Text style={[MAINS.label, { color: COLORS.orange }]}>À récupérer chez la boutique</Text>
                    )}
                    {parcel.toCollect > 0 && (
                        <Text style={[MAINS.label, { color: COLORS.orange }]}>
                            À encaisser : {formatPrix(parcel.toCollect, parcel.currency)}
                        </Text>
                    )}
                </View>
            </View>
        </Pressable>
    );
}