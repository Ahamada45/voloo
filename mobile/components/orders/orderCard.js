// import { Pressable, Text, View } from "react-native";
// import { ChevronRight, ShoppingBag } from "lucide-react-native";
// import { MAINS } from "@/constant/main";
// import { COLORS } from "@/constant/theme";
// import LoadingImage from "@/components/ui/loadingImage";
// import StatusPill from "@/components/orders/statusPill";
// import { formatDateTimeFull } from "@/utils/date";
// import { formatPrix } from "@/utils/format";
// import { itemCount, orderTotals, overallStatus } from "@/utils/orders";

// const MAX = 1;

// export default function OrderCard({ order, onPress }) {
//     const st = overallStatus(order);
//     const items = order.subOrders.flatMap((s) => s.items);
//     const qty = itemCount(items);
//     const shown = items.slice(0, MAX);
//     const extra = items.length - shown.length;
//     const parcels = order.subOrders.length;
//     const totals = orderTotals(order);

//     const firstItem = shown[0];
//     const productName = firstItem?.title || firstItem?.name || firstItem?.product?.name || "Produit sans nom";

//     return (
//         <Pressable
//             style={MAINS.addrCard}
//             onPress={() => onPress(order)}
//         >
//             <View style={[MAINS.row, { marginBottom: 8 }]}>
//                 <Text style={MAINS.h4}>#{order.number}</Text>
//                 <StatusPill tone={st.tone} label={st.pill} />
//             </View>
//             <View style={MAINS.btnRow}>
//                 <View style={MAINS.ordThumbRow}>
//                     {shown.map((it, i) => (
//                         <LoadingImage
//                             key={`${it.productId || i}-${i}`}
//                             source={it.image}
//                             style={MAINS.cartThumb}
//                             fallback={
//                                 <View>
//                                     <View style={[MAINS.cartThumb, MAINS.boxIcon]}>
//                                         <ShoppingBag size={18} color={COLORS.muted} />
//                                     </View>
//                                 </View>
//                             }
//                         />
//                     ))}
//                     {extra > 0 && (
//                         <View style={[MAINS.cartThumb, MAINS.boxIcon]}>
//                             <Text style={MAINS.h5}>+{extra}</Text>
//                         </View>
//                     )}
//                 </View>
//                 <View style={MAINS.field}>
//                     <View style={MAINS.row}>
//                         <View style={[, MAINS.field, { marginRight: 8 }]}>
//                             <Text style={MAINS.h4} numberOfLines={1}>{productName}</Text>
//                             <Text style={MAINS.h4}>
//                                 {qty} article{qty > 1 ? "s" : ""}{parcels > 1 ? ` · ${parcels} colis` : ""}
//                             </Text>
//                         </View>
//                         <ChevronRight size={18} color={COLORS.muted} />
//                     </View>
//                     <Text style={MAINS.h4}>{formatPrix(totals.total)}</Text>
//                     <Text style={MAINS.span}>{formatDateTimeFull(order.createdAt)}</Text>
//                 </View>
//             </View>
//         </Pressable>
//     );
// }

import { Pressable, Text, View } from "react-native";
import { ChevronRight, ShoppingBag } from "lucide-react-native";
import { MAINS } from "@/constant/main";
import { COLORS } from "@/constant/theme";
import LoadingImage from "@/components/ui/loadingImage";
import StatusPill from "@/components/orders/statusPill";
import { formatDateTimeFull } from "@/utils/date";
import { formatAmounts } from "@/utils/format";
import { itemCount, orderTotals, overallStatus } from "@/utils/orders";

const MAX = 1;

export default function OrderCard({ order, onPress }) {
    const st = overallStatus(order);
    const items = order.subOrders.flatMap((s) => s.items);
    const qty = itemCount(items);
    const shown = items.slice(0, MAX);
    const extra = items.length - shown.length;
    const parcels = order.subOrders.length;
    const totals = orderTotals(order);

    const firstItem = shown[0];
    const productName = firstItem?.title || firstItem?.name || firstItem?.product?.name || "Produit sans nom";

    return (
        <Pressable
            style={MAINS.addrCard}
            onPress={() => onPress(order)}
        >
            <View style={[MAINS.row, { marginBottom: 8 }]}>
                <Text style={MAINS.h4}>#{order.number}</Text>
                <StatusPill tone={st.tone} label={st.pill} />
            </View>
            <View style={MAINS.btnRow}>
                <View style={MAINS.ordThumbRow}>
                    {shown.map((it, i) => (
                        <LoadingImage
                            key={`${it.productId || i}-${i}`}
                            source={it.image}
                            style={MAINS.cartThumb}
                            fallback={
                                <View>
                                    <View style={[MAINS.cartThumb, MAINS.boxIcon]}>
                                        <ShoppingBag size={18} color={COLORS.muted} />
                                    </View>
                                </View>
                            }
                        />
                    ))}
                    {extra > 0 && (
                        <View style={[MAINS.cartThumb, MAINS.boxIcon]}>
                            <Text style={MAINS.h5}>+{extra}</Text>
                        </View>
                    )}
                </View>
                <View style={MAINS.field}>
                    <View style={MAINS.row}>
                        <View style={[, MAINS.field, { marginRight: 8 }]}>
                            <Text style={MAINS.h4} numberOfLines={1}>{productName}</Text>
                            <Text style={MAINS.h4}>
                                {qty} article{qty > 1 ? "s" : ""}{parcels > 1 ? ` · ${parcels} colis` : ""}
                            </Text>
                        </View>
                        <ChevronRight size={18} color={COLORS.muted} />
                    </View>
                    <Text style={MAINS.h4}>{formatAmounts(totals.total)}</Text>
                    <Text style={MAINS.span}>{formatDateTimeFull(order.createdAt)}</Text>
                </View>
            </View>
        </Pressable>
    );
}