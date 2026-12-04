// import { useCallback, useEffect, useState } from "react";
// import { Linking, Pressable, ScrollView, Text, View } from "react-native";
// import { useFocusEffect, useLocalSearchParams, useRouter } from "expo-router";
// import { useSafeAreaInsets } from "react-native-safe-area-context";
// import { MessagesCircle, PackageOpen, Phone, ShoppingBag, WifiOff } from "lucide-react-native";
// import { MAINS } from "@/constant/main";
// import { COLORS } from "@/constant/theme";
// import { getCountry } from "@/constant/countries";
// import { ORDER_STATUS } from "@/constant/orderStatus";
// import Button from "@/components/ui/button";
// import EmptyState from "@/components/ui/emptyState";
// import Loader from "@/components/ui/loader";
// import LoadingImage from "@/components/ui/loadingImage";
// import StatusPill from "@/components/orders/statusPill";
// import CourierGate from "@/components/courier/courierGate";
// import { useConfirm, useToast } from "@/context/feedbackContext";
// import { useRefreshControl } from "@/hooks/useRefreshControl";
// import { getErrorMessage } from "@/services/api";
// import { fetchCourierParcel, setCourierStatus } from "@/services/courier";
// import { formatPrix } from "@/utils/format";
// import AvatarDelivery from "@/components/ui/avatarDelivery";

// const HINTS = {
//     preparing: "Récupérez le colis auprès de la boutique, puis confirmez que vous partez le livrer.",
//     shipped: "Livrez le colis au client, puis scannez son code (ou saisissez-le) pour confirmer la remise.",
//     delivered: "Colis livré. Merci !",
// };

// const NEXT = {
//     preparing: {
//         label: "Colis récupéré, je pars livrer",
//         status: "shipped",
//         title: "Colis récupéré ?",
//         message: (p) => `Vous confirmez avoir récupéré ce colis chez ${p.shop.name}.`,
//         confirmLabel: "Oui, en route",
//         success: "Colis en route.",
//     },
//     shipped: {
//         label: "Colis livré",
//         status: "delivered",
//         title: "Confirmer la livraison ?",
//         message: (p) =>
//             p.toCollect > 0
//                 ? `Vous confirmez avoir remis le colis et encaissé ${formatPrix(p.toCollect, p.currency)}.`
//                 : "Vous confirmez avoir remis le colis au client.",
//         confirmLabel: "Oui, livré",
//         success: "Livraison confirmée.",
//     },
// };

// const mapUrl = (...parts) =>
//     `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(parts.filter(Boolean).join(", "))}`;

// function Card({ title, children }) {
//     return (
//         <View style={MAINS.addrCard}>
//             <Text style={MAINS.h4}>{title}</Text>
//             {children}
//         </View>
//     );
// }

// const contactActions = (phone) =>
//     phone
//         ? [
//             {
//                 key: "call",
//                 icon: Phone,
//                 onPress: () => Linking.openURL(`tel:${phone}`)
//             },
//             {
//                 key: "sms",
//                 icon: MessagesCircle,
//                 onPress: () => Linking.openURL(`sms:${phone}`)
//             },
//         ]
//         : [];

// function ParcelDetail() {
//     const { id } = useLocalSearchParams();
//     const insets = useSafeAreaInsets();
//     const toast = useToast();
//     const confirm = useConfirm();
//     const [parcel, setParcel] = useState(undefined);
//     const [error, setError] = useState(null);
//     const [busy, setBusy] = useState(false);
//     const router = useRouter();

//     const load = useCallback(async () => {
//         try {
//             setParcel(await fetchCourierParcel(id));
//             setError(null);
//         } catch (err) {
//             setError(err);
//         }
//     }, [id]);

//     useFocusEffect(useCallback(() => { load(); }, [load]));

//     const refreshControl = useRefreshControl(load);

//     if (parcel === undefined) {
//         return error ? (
//             <EmptyState
//                 icon={error.status === 404 ? PackageOpen : WifiOff}
//                 title={error.status === 404 ? "Colis introuvable" : "Une erreur est survenue"}
//                 text={getErrorMessage(error)}
//                 actionLabel={error.status === 404 ? undefined : "Réessayer"}
//                 onAction={load}
//             />
//         ) : (
//             <Loader size="small" />
//         );
//     }

//     const action = NEXT[parcel.status];
//     const st = ORDER_STATUS[parcel.status];
//     const a = parcel.address;
//     const country = getCountry(a.country)?.name ?? a.country;
//     const variantText = (i) => [i.variant?.color, i.variant?.size].filter(Boolean).join(" · ");

//     const advance = async () => {
//         const ok = await confirm({
//             title: action.title,
//             message: action.message(parcel),
//             confirmLabel: action.confirmLabel,
//         });
//         if (!ok) return;

//         setBusy(true);
//         try {
//             setParcel(await setCourierStatus(id, action.status));
//             toast.success(action.success);
//         } catch (err) {
//             toast.error(err.message);
//         } finally {
//             setBusy(false);
//         }
//     };

//     return (
//         <View style={MAINS.field}>
//             <ScrollView
//                 contentContainerStyle={MAINS.cartList}
//                 refreshControl={refreshControl}
//                 showsVerticalScrollIndicator={false}
//             >
//                 <Card title={`Colis #${parcel.orderNumber}`}>
//                     {!!st && <StatusPill tone={st.tone} label={st.label} />}
//                     <Text style={MAINS.span}>{HINTS[parcel.status]}</Text>
//                 </Card>

//                 {parcel.toCollect > 0 ? (
//                     <View style={[MAINS.addrCard, { borderColor: COLORS.orange }]}>
//                         <Text style={MAINS.h4}>À encaisser à la livraison</Text>
//                         <Text style={[MAINS.h1, { color: COLORS.orange }]}>
//                             {formatPrix(parcel.toCollect, parcel.currency)}
//                         </Text>
//                     </View>
//                 ) : (
//                     parcel.paid && <Text style={MAINS.h4}>Colis déjà payé : rien à encaisser.</Text>
//                 )}

//                 <Card title="À récupérer chez">
//                     <AvatarDelivery
//                         label={parcel.shop.name}
//                         phone={parcel.shop.phone}
//                         adress={[parcel.shop.address, parcel.shop.city].filter(Boolean).join(", ")}
//                         actions={contactActions(parcel.shop.phone)}
//                     />
//                     {!!(parcel.shop.address || parcel.shop.city) && (
//                         <>
//                             <Pressable
//                                 style={[MAINS.cartMetaRow, { top: 10, marginBottom: 10 }]}
//                                 onPress={() => Linking.openURL(mapUrl(parcel.shop.address, parcel.shop.city))}>
//                                 <Text style={MAINS.label}>Voir sur la carte</Text>
//                             </Pressable>
//                         </>
//                     )}
//                 </Card>

//                 <Card title="Livrer à">
//                     <AvatarDelivery
//                         label={parcel.customer?.name}
//                         phone={parcel.customer?.phone}
//                         adress={[a?.street, a?.details].filter(Boolean).join(", ")}
//                         city={[a?.city, country].filter(Boolean).join(", ")}
//                         actions={contactActions(parcel.customer?.phone)}
//                     />

//                     <Pressable
//                         style={[MAINS.cartMetaRow, { top: 10, marginBottom: 10 }]}
//                         onPress={() => Linking.openURL(mapUrl(a?.street, a?.city, country))}>
//                         <Text style={MAINS.label}>Voir sur la carte</Text>
//                     </Pressable>
//                 </Card>

//                 <Card title={`Articles (${parcel.items.reduce((n, i) => n + i.quantity, 0)})`}>
//                     {parcel.items.map((i, idx) => (
//                         <View key={`${i.productId}-${idx}`} style={MAINS.btnRow}>
//                             <LoadingImage
//                                 source={i.image}
//                                 style={MAINS.cartThumb}
//                                 fallback={
//                                     <View style={[MAINS.cartThumb, MAINS.boxIcon]}>
//                                         <ShoppingBag size={18} color={COLORS.muted} />
//                                     </View>
//                                 }
//                             />
//                             <View style={MAINS.field}>
//                                 <Text style={MAINS.h5} numberOfLines={2}>{i.name}</Text>
//                                 {!!variantText(i) && <Text style={MAINS.span}>{variantText(i)}</Text>}
//                                 <Text style={MAINS.span}>Quantité : {i.quantity}</Text>
//                             </View>
//                         </View>
//                     ))}
//                 </Card>
//             </ScrollView>

//             {/* {!!action && (
//                 <View style={[MAINS.boxBar, { paddingBottom: insets.bottom + 12 }]}>
//                     <Button title={action.label} loading={busy} onPress={advance} />
//                 </View>
//             )} */}
//             {/* {!!action && (
//                 <View style={[MAINS.boxBar, { paddingBottom: insets.bottom + 12 }]}>
//                     <Button title={action.label} loading={busy} onPress={advance} />
//                 </View>
//             )} */}
//             {parcel.status === "shipped" && (
//                 <View style={[MAINS.boxBar, { paddingBottom: insets.bottom + 12 }]}>
//                     <Button title="Confirmer la livraison" onPress={() => router.push(`/courier-scan/${id}`)} />
//                 </View>
//             )}
//         </View>
//     );
// }

// export default function CourierOrderDetail() {
//     return (
//         <CourierGate title="Détail de la livraison">
//             <ParcelDetail />
//         </CourierGate>
//     );
// }

import { useCallback, useState } from "react";
import { Linking, Pressable, ScrollView, Text, View } from "react-native";
import { useFocusEffect, useLocalSearchParams, useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { MessagesCircle, PackageOpen, Phone, ShoppingBag, WifiOff } from "lucide-react-native";
import { MAINS } from "@/constant/main";
import { COLORS } from "@/constant/theme";
import { getCountry } from "@/constant/countries";
import { ORDER_STATUS } from "@/constant/orderStatus";
import Button from "@/components/ui/button";
import EmptyState from "@/components/ui/emptyState";
import Loader from "@/components/ui/loader";
import LoadingImage from "@/components/ui/loadingImage";
import StatusPill from "@/components/orders/statusPill";
import CourierGate from "@/components/courier/courierGate";
import AvatarDelivery from "@/components/ui/avatarDelivery";
import { useConfirm, useToast } from "@/context/feedbackContext";
import { useRefreshControl } from "@/hooks/useRefreshControl";
import { getErrorMessage } from "@/services/api";
import { fetchCourierParcel, setCourierStatus } from "@/services/courier";
import { formatPrix } from "@/utils/format";

const HINTS = {
    preparing: "Récupérez le colis auprès de la boutique, puis confirmez que vous partez le livrer.",
    shipped: "Livrez le colis au client, puis scannez son code (ou saisissez-le) pour confirmer la remise.",
    delivered: "Colis livré. Merci !",
};

// Seule étape confirmée par un simple bouton : la livraison, elle, passe par le code du client
const START = {
    label: "Colis récupéré, je pars livrer",
    status: "shipped",
    title: "Colis récupéré ?",
    message: (p) => `Vous confirmez avoir récupéré ce colis chez ${p.shop.name}.`,
    confirmLabel: "Oui, en route",
    success: "Colis en route.",
};

const mapUrl = (...parts) =>
    `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(parts.filter(Boolean).join(", "))}`;

const contactActions = (phone) =>
    phone
        ? [
            { key: "call", icon: Phone, onPress: () => Linking.openURL(`tel:${phone}`) },
            { key: "sms", icon: MessagesCircle, onPress: () => Linking.openURL(`sms:${phone}`) },
        ]
        : [];

function Card({ title, children }) {
    return (
        <View style={MAINS.addrCard}>
            <Text style={MAINS.h4}>{title}</Text>
            {children}
        </View>
    );
}

function MapButton({ url }) {
    return (
        <Pressable style={[MAINS.cartMetaRow, { top: 10, marginBottom: 10 }]} onPress={() => Linking.openURL(url)}>
            <Text style={MAINS.label}>Voir sur la carte</Text>
        </Pressable>
    );
}

function ParcelDetail() {
    const { id } = useLocalSearchParams();
    const router = useRouter();
    const insets = useSafeAreaInsets();
    const toast = useToast();
    const confirm = useConfirm();
    const [parcel, setParcel] = useState(undefined);
    const [error, setError] = useState(null);
    const [busy, setBusy] = useState(false);

    const load = useCallback(async () => {
        try {
            setParcel(await fetchCourierParcel(id));
            setError(null);
        } catch (err) {
            setError(err);
        }
    }, [id]);

    // Rechargé à chaque retour sur l'écran (ex. après le scan)
    useFocusEffect(useCallback(() => { load(); }, [load]));

    const refreshControl = useRefreshControl(load);

    if (parcel === undefined) {
        return error ? (
            <EmptyState
                icon={error.status === 404 ? PackageOpen : WifiOff}
                title={error.status === 404 ? "Colis introuvable" : "Une erreur est survenue"}
                text={getErrorMessage(error)}
                actionLabel={error.status === 404 ? undefined : "Réessayer"}
                onAction={load}
            />
        ) : (
            <Loader size="small" />
        );
    }

    const st = ORDER_STATUS[parcel.status];
    const a = parcel.address;
    const country = getCountry(a.country)?.name ?? a.country;
    const shopPlace = [parcel.shop.address, parcel.shop.city].filter(Boolean).join(", ");
    const variantText = (i) => [i.variant?.color, i.variant?.size].filter(Boolean).join(" · ");
    const canStart = parcel.status === "preparing";
    const canConfirm = parcel.status === "shipped";

    const start = async () => {
        const ok = await confirm({
            title: START.title,
            message: START.message(parcel),
            confirmLabel: START.confirmLabel,
        });
        if (!ok) return;

        setBusy(true);
        try {
            setParcel(await setCourierStatus(id, START.status));
            toast.success(START.success);
        } catch (err) {
            toast.error(err.message);
        } finally {
            setBusy(false);
        }
    };

    return (
        <View style={MAINS.field}>
            <ScrollView
                contentContainerStyle={MAINS.cartList}
                refreshControl={refreshControl}
                showsVerticalScrollIndicator={false}
            >
                <Card title={`Colis #${parcel.orderNumber}`}>
                    {!!st && <StatusPill tone={st.tone} label={st.label} />}
                    <Text style={MAINS.span}>{HINTS[parcel.status]}</Text>
                </Card>

                {parcel.toCollect > 0 ? (
                    <View style={[MAINS.addrCard, { borderColor: COLORS.orange }]}>
                        <Text style={MAINS.h4}>À encaisser à la livraison</Text>
                        <Text style={[MAINS.h1, { color: COLORS.orange }]}>
                            {formatPrix(parcel.toCollect, parcel.currency)}
                        </Text>
                    </View>
                ) : (
                    parcel.paid && <Text style={MAINS.h4}>Colis déjà payé : rien à encaisser.</Text>
                )}

                <Card title="À récupérer chez">
                    <AvatarDelivery
                        label={parcel.shop.name}
                        phone={parcel.shop.phone}
                        adress={shopPlace}
                        actions={contactActions(parcel.shop.phone)}
                    />
                    {!!shopPlace && <MapButton url={mapUrl(parcel.shop.address, parcel.shop.city)} />}
                </Card>

                <Card title="Livrer à">
                    <AvatarDelivery
                        label={parcel.customer?.name}
                        phone={parcel.customer?.phone}
                        adress={[a?.street, a?.details].filter(Boolean).join(", ")}
                        city={[a?.city, country].filter(Boolean).join(", ")}
                        actions={contactActions(parcel.customer?.phone)}
                    />
                    <MapButton url={mapUrl(a?.street, a?.city, country)} />
                </Card>

                <Card title={`Articles (${parcel.items.reduce((n, i) => n + i.quantity, 0)})`}>
                    {parcel.items.map((i, idx) => (
                        <View key={`${i.productId}-${idx}`} style={MAINS.btnRow}>
                            <LoadingImage
                                source={i.image}
                                style={MAINS.cartThumb}
                                fallback={
                                    <View style={[MAINS.cartThumb, MAINS.boxIcon]}>
                                        <ShoppingBag size={18} color={COLORS.muted} />
                                    </View>
                                }
                            />
                            <View style={MAINS.field}>
                                <Text style={MAINS.h5} numberOfLines={2}>{i.name}</Text>
                                {!!variantText(i) && <Text style={MAINS.span}>{variantText(i)}</Text>}
                                <Text style={MAINS.span}>Quantité : {i.quantity}</Text>
                            </View>
                        </View>
                    ))}
                </Card>
            </ScrollView>

            {(canStart || canConfirm) && (
                <View style={[MAINS.boxBar, { paddingBottom: insets.bottom + 12 }]}>
                    {canStart ? (
                        <Button title={START.label} loading={busy} onPress={start} />
                    ) : (
                        <Button title="Confirmer la livraison" onPress={() => router.push(`/courier-scan/${id}`)} />
                    )}
                </View>
            )}
        </View>
    );
}

export default function CourierOrderDetail() {
    return (
        <CourierGate title="Détail de la livraison">
            <ParcelDetail />
        </CourierGate>
    );
}