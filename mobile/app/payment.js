import { useEffect, useState } from "react";
import { ScrollView, Text, View } from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Clock } from "lucide-react-native";
import { MAINS } from "@/constant/main";
import { COLORS } from "@/constant/theme";
import { MESSAGES } from "@/constant/messages";
import { PAYMENT_METHODS } from "@/constant/payments";
import Header from "@/components/navs/header";
import Button from "@/components/ui/button";
import { useOrders } from "@/context/orderContext";
import { useToast } from "@/context/feedbackContext";
import { formatDate } from "@/utils/shipping";
import { formatPrix } from "@/utils/format";
import EmptyState from "@/components/ui/emptyState";

export default function Payment() {
    const { id } = useLocalSearchParams();
    const router = useRouter();
    const insets = useSafeAreaInsets();
    const toast = useToast();
    const { getOrder, load, pay: payOnServer } = useOrders();
    const order = getOrder(id);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (!order) load(id).catch(() => { });
    }, [id]);

    const due = order?.subOrders.filter((s) => s.status === "awaiting_payment") ?? [];
    const amount = due.reduce((sum, s) => sum + s.total, 0);
    const deadline = due[0]?.expiresAt ? new Date(due[0].expiresAt) : null;

    const goSuccess = () => router.replace({ pathname: "/order-success", params: { id } });

    const pay = async () => {
        setLoading(true);
        try {
            await payOnServer(id);
            toast.success(MESSAGES.order.paymentSuccess);
            goSuccess();
        } catch (err) {
            toast.error(err.message || MESSAGES.order.paymentFailed);
        } finally {
            setLoading(false);
        }
    };

    return (
        <View style={MAINS.container}>
            <Header title="Paiement" />

            <ScrollView contentContainerStyle={MAINS.cartList} showsVerticalScrollIndicator={false}>
                {due.length === 0 ? (
                    <EmptyState
                        text="Aucun paiement en attente pour cette commande."
                        style={{ flex: 0, paddingVertical: 40 }}
                    />
                ) : (
                    <>
                        <View style={MAINS.payHero}>
                            <Text style={MAINS.h4}>Montant à payer maintenant</Text>
                            <Text style={MAINS.payAmount}>{formatPrix(amount)}</Text>
                            <Text style={MAINS.h4}>Commande #{order?.number}</Text>
                        </View>

                        <View style={MAINS.addrCard}>
                            {due.map((s) => (
                                <View key={s.id} style={MAINS.lineRow}>
                                    <View style={MAINS.field}>
                                        <Text style={MAINS.h5}>{s.shop.name}</Text>
                                        <Text style={MAINS.h4}>{PAYMENT_METHODS[s.payment]?.short}</Text>
                                    </View>
                                    <Text style={MAINS.h5}>{formatPrix(s.total)}</Text>
                                </View>
                            ))}
                        </View>

                        <View style={MAINS.payInfo}>
                            <Clock size={18} color={COLORS.badge} />
                            <Text style={MAINS.payInfoText}>
                                Votre colis ne sera expédié qu'après réception du paiement.
                                {deadline ? ` Sans paiement avant le ${formatDate(deadline)}, cette partie de la commande sera annulée.` : ""}
                            </Text>
                        </View>

                        {__DEV__ && (
                            <Text style={MAINS.h6}>
                                Simulation : en production, la page sécurisée de votre banque s'ouvre ici.
                            </Text>
                        )}
                    </>
                )}
            </ScrollView>

            <View style={[MAINS.boxBar, { paddingBottom: insets.bottom + 12, gap: 10 }]}>
                {due.length > 0 && (
                    <Button
                        title={`PAYER : ${formatPrix(amount)}`}
                        loading={loading}
                        onPress={pay}
                    />
                )}
                <Button
                    title={due.length > 0 ? "Payer plus tard" : "CONTINUER"}
                    variant="outline"
                    disabled={loading}
                    onPress={goSuccess}
                />
            </View>
        </View>
    );
}