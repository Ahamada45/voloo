import { Pressable, Share, Text, View } from "react-native";
import { Package, Truck } from "lucide-react-native";
import { MAINS } from "@/constant/main";
import { COLORS } from "@/constant/theme";
import { ORDER_STATUS } from "@/constant/orderStatus";
import { PAYMENT_METHODS } from "@/constant/payments";
import OrderTracker from "@/components/orders/orderTracker";
import OrderItemRow from "@/components/orders/orderItemRow";
import StatusPill from "@/components/orders/statusPill";
import ActionRow, { getActions } from "@/components/orders/orderActions";
import { formatDateTime } from "@/utils/date";
import { formatPrix } from "@/utils/format";
import { ADVANCEABLE, canTrack, isDone, itemCount } from "@/utils/orders";
import { formatDate } from "@/utils/shipping";
import { useCopy } from "@/hooks/useCopy";
import DeliveryCodeCard from "@/components/orders/deliveryCodeCard";
import { useRouter } from "expo-router";
import Button from "@/components/ui/button";

export default function ParcelBlock({ order, sub, index, multi, handlers, onOpenProduct, onAdvance }) {
    const cfg = ORDER_STATUS[sub.status];
    const method = PAYMENT_METHODS[sub.payment];
    const MethodIcon = method?.icon;
    const qty = itemCount(sub.items);
    const history = sub.history ?? [];
    const showTracker = !isDone(sub);
    const doneAt = isDone(sub) ? history.find((h) => h.status === sub.status)?.at : null;
    const router = useRouter();

    const eta =
        ["confirmed", "preparing", "shipped"].includes(sub.status) && sub.estimatedDelivery
            ? `Livraison au plus tard le ${formatDate(new Date(sub.estimatedDelivery))}`
            : null;

    let payText = null;
    if (!isDone(sub) && method) {
        if (sub.paid) payText = sub.payment === "cod" ? "Payé à la livraison" : `Payé par ${method.short.toLowerCase()}`;
        else if (sub.status === "awaiting_payment")
            payText = `${method.short} · à régler avant le ${formatDate(new Date(sub.expiresAt))}`;
        else payText = `Paiement à la livraison · ${formatPrix(sub.total, sub.currency)}`;
    }

    const tracker = <OrderTracker status={sub.status} history={history} />;
    const actions = multi ? getActions(order, sub, true, handlers) : [];
    const copy = useCopy();

    return (
        <View style={MAINS.gap}>
            {multi && (
                <View style={MAINS.coLabelRow}>
                    <Text style={[MAINS.coLabel, MAINS.field]} numberOfLines={1}>
                        Colis {index + 1}/{order.subOrders.length} · {sub.shop.name}
                    </Text>
                    <StatusPill tone={cfg.tone} label={cfg.label} />
                </View>
            )}

            {showTracker && !multi && tracker}
            {sub.status === "shipped" && <DeliveryCodeCard orderId={order.id} parcelId={sub.id} />}

            <View style={[MAINS.addrCard, MAINS.gap]}>
                {showTracker && multi && tracker}

                {!!sub.tracking && ["shipped", "delivered"].includes(sub.status) && (
                    <View style={MAINS.ordTrackBox}>
                        <Text style={MAINS.h4}>boutique : {sub.shop.name}</Text>
                        <Text style={MAINS.h4}>{sub.tracking.carrier}</Text>
                        <View style={MAINS.row}>
                            <Text style={MAINS.h4}>N° de suivi : {sub.tracking.number}</Text>
                            <Pressable
                                hitSlop={8}
                                onPress={() => copy(sub.tracking.number, "Numéro de suivi copié")}
                            >
                                <Text style={MAINS.authLink}>Partager</Text>
                            </Pressable>
                        </View>
                    </View>
                )}

                <View style={MAINS.row}>
                    <View style={MAINS.addrHead}>
                        <Package size={18} color={COLORS.dark} />
                        <Text style={MAINS.h5}>Articles commandés</Text>
                    </View>
                    <View style={MAINS.cartMetaRow}>
                        <Text style={MAINS.label}>{qty} article{qty > 1 ? "s" : ""}</Text>
                    </View>
                </View>

                {sub.items.map((it, i) => (
                    <View key={`${it.productId}-${it.variant?.id ?? i}`} style={MAINS.gap}>
                        {i > 0 && <View style={MAINS.divider} />}
                        <OrderItemRow item={it} currency={sub.currency} onPress={onOpenProduct} />
                    </View>
                ))}

                {(!!eta || !!payText || !!doneAt) && <View style={MAINS.divider} />}
                {!!doneAt && <Text style={MAINS.parcelNames}>{cfg.label} le {formatDateTime(doneAt)}</Text>}
                {!!eta && (
                    <View style={MAINS.addrHead}>
                        <Truck size={18} color={COLORS.dark} />
                        <Text style={MAINS.h4}>{eta}</Text>
                    </View>
                )}
                {!!payText && (
                    <View style={MAINS.addrHead}>
                        <MethodIcon size={18} color={COLORS.dark} />
                        <Text style={MAINS.h4}>{payText}</Text>
                    </View>
                )}

                {canTrack(sub) && (
                    <Button
                        title="Suivre le colis"
                        variant="outline"
                        onPress={() => router.push(`/order-track/${order.id}?parcel=${sub.id}`)}
                    />
                )}
                {multi && <ActionRow actions={actions} />}
            </View>

        </View>
    );
}