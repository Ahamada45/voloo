import { Linking, Pressable, ScrollView, Share, Text, View } from "react-native";
import { useLocalSearchParams } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { CalendarDays, Headset, MapPin, PackageOpen } from "lucide-react-native";
import { MAINS } from "@/constant/main";
import { COLORS } from "@/constant/theme";
import { getCountry } from "@/constant/countries";
import Header from "@/components/navs/header";
import EmptyState from "@/components/ui/emptyState";
import StatusBanner from "@/components/orders/statusBanner";
import ParcelBlock from "@/components/orders/parcelBlock";
import ActionRow, { getActions } from "@/components/orders/orderActions";
import { useOrders } from "@/context/orderContext";
import { useOrderActions } from "@/hooks/useOrderActions";
import { useOpenProduct } from "@/hooks/useOpenProduct";
import { formatDateTimeFull } from "@/utils/date";
import { formatAmounts } from "@/utils/format";
import { orderTotals, overallStatus, subKey } from "@/utils/orders";
import { useEffect } from "react";
import { useRefreshControl } from "@/hooks/useRefreshControl";
import { useCopy } from "@/hooks/useCopy";

export default function OrderDetail() {
    const { id } = useLocalSearchParams();
    const insets = useSafeAreaInsets();
    const openProduct = useOpenProduct();
    const handlers = useOrderActions();
    const { getOrder, advance, load } = useOrders();
    const order = getOrder(id);

    useEffect(() => { if (!order) load(id).catch(() => { }); }, [id]);
    const refreshControl = useRefreshControl(() => load(id));

    if (!order) {
        return (
            <View style={MAINS.container}>
                <Header showBack title="Détail de commande" />
                <EmptyState icon={PackageOpen} title="Commande introuvable" />
            </View>
        );
    }

    const multi = order.subOrders.length > 1;
    const overall = overallStatus(order);
    const totals = orderTotals(order);
    const addr = order.address;
    const country = getCountry(addr.country)?.name ?? "Maroc";
    const hasAwaiting = order.subOrders.some((s) => s.status === "awaiting_payment");

    const barActions = multi
        ? hasAwaiting ? [{ title: "Payer maintenant", variant: "primary", onPress: () => handlers.pay(order) }] : []
        : getActions(order, order.subOrders[0], false, handlers);

    const copy = useCopy();

    return (
        <View style={MAINS.container}>
            <Header showBack title="Détail de commande"
                iconRight={[{ icon: Headset, onPress: handlers.soon }]}
            />

            <ScrollView
                contentContainerStyle={MAINS.cartList}
                refreshControl={refreshControl}
                showsVerticalScrollIndicator={false}
            >
                <View style={MAINS.ordChipRow}>
                    <Pressable
                        style={[MAINS.cartMetaRow, { backgroundColor: COLORS.border }]}
                        onPress={() => copy(order.number, "Numéro de commande copié")}
                    >
                        <Text style={MAINS.label}>#{order?.number}</Text>
                    </Pressable>
                    <View style={[MAINS.cartMetaRow, { backgroundColor: COLORS.border }]}>
                        <CalendarDays size={14} color={COLORS.dark} />
                        <Text style={MAINS.label}>{formatDateTimeFull(order.createdAt)}</Text>
                    </View>
                </View>

                <StatusBanner
                    tone={overall.tone}
                    icon={overall.icon}
                    title={overall.title}
                    text={overall.text}
                />

                {order.subOrders.map((s, i) => (
                    <ParcelBlock
                        key={subKey(s)}
                        order={order}
                        sub={s}
                        index={i}
                        multi={multi}
                        handlers={handlers}
                        onOpenProduct={openProduct}
                        onAdvance={() => advance(order.id, subKey(s))}
                    />
                ))}

                {/* ADRESSE */}
                <View style={MAINS.addrCard}>
                    <View style={[MAINS.row, { marginBottom: 6 }]}>
                        <View style={MAINS.addrHead}>
                            <MapPin size={18} color={COLORS.dark} />
                            <Text style={MAINS.h5}>Adresse de livraison</Text>
                        </View>
                    </View>
                    <View style={MAINS.coAddrBox}>
                        <Text style={MAINS.h5}>{addr.name}</Text>
                        <Text style={MAINS.h5}>{addr.phone}</Text>
                        <Text style={MAINS.h6}>{addr.street}{addr.postal ? `, ${addr.postal}` : ""}</Text>
                        <Text style={MAINS.h6}>{addr.city}, {country}</Text>
                    </View>
                </View>

                {/* RÉSUMÉ */}
                <View style={MAINS.coGroup}>
                    <View style={MAINS.addrCard}>
                        <View style={MAINS.row}>
                            <Text style={MAINS.h4}>Sous-total</Text>
                            <Text style={MAINS.h4}>{formatAmounts(totals.subtotal)}</Text>
                        </View>
                        <View style={MAINS.row}>
                            <Text style={MAINS.h4}>Frais de livraison</Text>
                            {totals.shipping.length > 0
                                ? <Text style={MAINS.h4}>{formatAmounts(totals.shipping)}</Text>
                                : <Text style={MAINS.h4}>Gratuite</Text>}
                        </View>
                        <View style={MAINS.divider} />
                        <View style={MAINS.row}>
                            <Text style={MAINS.h5}>Total</Text>
                            <Text style={MAINS.h5}>{formatAmounts(totals.total)}</Text>
                        </View>
                    </View>
                    {/* {totals.paid > 0 && (
                        <View style={MAINS.lineRow}>
                            <Text style={MAINS.lineLabel}>Déjà payé</Text>
                            <Text style={MAINS.lineValueFree}>{formatAmounts(totals.paid)}</Text>
                        </View>
                    )}
                    {totals.dueOnline > 0 && (
                        <View style={MAINS.lineRow}>
                            <Text style={MAINS.lineLabel}>À payer maintenant (en ligne)</Text>
                            <Text style={MAINS.lineValue}>{formatAmounts(totals.dueOnline)}</Text>
                        </View>
                    )}
                    {totals.dueCod > 0 && (
                        <View style={MAINS.lineRow}>
                            <Text style={MAINS.lineLabel}>À payer à la livraison</Text>
                            <Text style={MAINS.lineValue}>{formatAmounts(totals.dueCod)}</Text>
                        </View>
                    )} */}
                </View>
            </ScrollView>

            {barActions.length > 0 && (
                <View style={[MAINS.boxBar, { paddingBottom: insets.bottom + 12 }]}>
                    <ActionRow actions={barActions} />
                </View>
            )}
        </View>
    );
}