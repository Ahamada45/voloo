import { useCallback, useEffect, useState } from "react";
import { ScrollView, Text, View } from "react-native";
import { useFocusEffect, useLocalSearchParams } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Headset, PackageOpen, Truck } from "lucide-react-native";
import { MAINS } from "@/constant/main";
import { LIVE, ORDER_STATUS, STEPS, TONES, TRACK_TITLE } from "@/constant/orderStatus";
import { COLORS } from "@/constant/theme";
import Header from "@/components/navs/header";
import EmptyState from "@/components/ui/emptyState";
import AvatarDelivery from "@/components/ui/avatarDelivery";
import StatusBanner from "@/components/orders/statusBanner";
import TrackTimeline from "@/components/orders/trackTimeline";
import { useOrders } from "@/context/orderContext";
import { useOrderActions } from "@/hooks/useOrderActions";
import { useRefreshControl } from "@/hooks/useRefreshControl";
import { fetchParcelCourier } from "@/services/orders";
import { contactActions } from "@/utils/contact";
import { formatDateTime } from "@/utils/date";
import { formatDate } from "@/utils/shipping";

const POLL_MS = 20000;

export default function OrderTrack() {
    const { id, parcel } = useLocalSearchParams();
    const insets = useSafeAreaInsets();
    const handlers = useOrderActions();
    const { getOrder, load } = useOrders();
    const [courier, setCourier] = useState(null);

    const order = getOrder(id);
    const sub = order?.subOrders.find((s) => s.id === parcel);
    const status = sub?.status;
    const live = LIVE.includes(status);

    // MISE À JOUR AUTOMATIQUE TANT QUE LE COLIS EST EN COURS
    useFocusEffect(
        useCallback(() => {
            load(id).catch(() => { });
            if (!live) return undefined;
            const timer = setInterval(() => load(id).catch(() => { }), POLL_MS);
            return () => clearInterval(timer);
        }, [id, load, live])
    );

    // INFOS DU LIVREUR : seulement quand le colis est en route (sinon 409, donc pas de livreur)
    useEffect(() => {
        if (status !== "shipped") {
            setCourier(null);
            return undefined;
        }
        let alive = true;
        fetchParcelCourier(id, parcel)
            .then((c) => alive && setCourier(c))
            .catch(() => alive && setCourier(null));
        return () => { alive = false; };
    }, [id, parcel, status]);

    const refreshControl = useRefreshControl(() => load(id));

    if (!sub) {
        return (
            <View style={MAINS.container}>
                <Header showBack title="Suivi de commande" />
                <EmptyState icon={PackageOpen} title="Colis introuvable" />
            </View>
        );
    }

    const history = sub.history ?? [];
    const inFlow = STEPS.includes(status);
    const multi = order.subOrders.length > 1;
    const index = order.subOrders.findIndex((s) => s.id === parcel);

    const deliveredAt = history.find((h) => h.status === "delivered")?.at;
    const subtitle =
        status === "delivered"
            ? deliveredAt ? `Livré le ${formatDateTime(deliveredAt)}` : ""
            : sub.estimatedDelivery ? `Livraison au plus tard le ${formatDate(new Date(sub.estimatedDelivery))}` : "";

    const showCourierBar = status === "shipped" && (courier || sub.tracking);

    return (
        <View style={MAINS.container}>
            <Header showBack title="Suivi de commande" iconRight={[{ icon: Headset, onPress: handlers.soon }]} />

            <ScrollView
                contentContainerStyle={MAINS.cartList}
                refreshControl={refreshControl}
                showsVerticalScrollIndicator={false}
            >
                {multi && (
                    <Text style={MAINS.coLabel} numberOfLines={1}>
                        Colis {index + 1}/{order.subOrders.length} · {sub.shop.name}
                    </Text>
                )}

                {inFlow ? (
                    <>
                        <View style={{ alignItems: "center", gap: 6, paddingVertical: 16 }}>
                            <View style={[MAINS.cercle, { width: 72, height: 72, backgroundColor: TONES.main.bg }]}>
                                <Truck size={34} color={COLORS.orange} />
                            </View>
                            <Text style={MAINS.h1}>{TRACK_TITLE[status]}</Text>
                            {!!subtitle && <Text style={MAINS.span}>{subtitle}</Text>}
                        </View>
                        <TrackTimeline status={status} history={history} estimatedDelivery={sub.estimatedDelivery} />
                    </>
                ) : (
                    <StatusBanner
                        tone={ORDER_STATUS[status].tone}
                        icon={ORDER_STATUS[status].icon}
                        title={ORDER_STATUS[status].banner}
                        text={ORDER_STATUS[status].text}
                    />
                )}
            </ScrollView>

            {showCourierBar && (
                <View style={[MAINS.boxBar, { paddingBottom: insets.bottom + 12 }]}>
                    {courier ? (
                        <AvatarDelivery
                            label={courier.name}
                            phone={courier.phone}
                            actions={contactActions(courier.phone)}
                        />
                    ) : (
                        <>
                            <Text style={MAINS.h4}>{sub.tracking.carrier}</Text>
                            <Text style={MAINS.span}>N° de suivi : {sub.tracking.number}</Text>
                        </>
                    )}
                </View>
            )}
        </View>
    );
}