import { useState } from "react";
import { Pressable, ScrollView, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { MAINS } from "@/constant/main";
import { COLORS } from "@/constant/theme";
import Button from "@/components/ui/button";
import Checkbox from "@/components/ui/checkbox";
import ShopGate from "@/components/seller/shopGate";
import { useToast } from "@/context/feedbackContext";
import { useHandleBack } from "@/hooks/useHandleBack";
import { updateMyShop } from "@/services/shop";
import { Wallet, CreditCard, Landmark, Truck } from "lucide-react-native";

const METHODS = [
    { value: "card", label: "Carte bancaire", hint: "Payée en ligne avant l'expédition.", icon: CreditCard },
    { value: "bank", label: "Virement bancaire", hint: "Payé en ligne avant l'expédition.", icon: Landmark },
    { value: "paypal", label: "PayPal", hint: "Payé en ligne avant l'expédition.", icon: Wallet },
    { value: "cod", label: "Paiement à la livraison", hint: "Uniquement dans le pays de votre boutique.", icon: Truck },
];

function PaymentsForm({ shop, onSaved }) {
    const insets = useSafeAreaInsets();
    const toast = useToast();
    const handleBack = useHandleBack();
    const [selected, setSelected] = useState(shop.payments ?? []);
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    const international = shop.zones.some((z) => z.countries.some((c) => c !== shop.country));

    const toggle = (value) => {
        setError("");
        setSelected((s) => (s.includes(value) ? s.filter((x) => x !== value) : [...s, value]));
    };

    const submit = async () => {
        if (selected.length === 0) return setError("Choisissez au moins un mode de paiement.");
        if (international && selected.every((p) => p === "cod")) {
            return setError("Pour livrer à l'international, activez au moins un paiement en ligne.");
        }

        setLoading(true);
        try {
            onSaved(await updateMyShop({ payments: selected }));
            toast.success("Paiements enregistrés");
            handleBack();
        } catch (err) {
            toast.error(err.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <View style={MAINS.field}>
            <ScrollView
                contentContainerStyle={[MAINS.cartList, MAINS.gap,
                { backgroundColor: COLORS.white, marginTop: 10 }
                ]}
                showsVerticalScrollIndicator={false}
            >
                <Text style={MAINS.span}>
                    Choisissez une seule fois les modes de paiement de votre boutique : ils s'appliquent à toutes vos zones
                    de livraison. Les commandes internationales sont toujours payées en ligne avant l'expédition.
                </Text>
                <View style={MAINS.divider} />
                {METHODS.map((m) => {
                    const Icon = m.icon
                    return (
                        <Pressable key={m.value} style={MAINS.payRow} onPress={() => toggle(m.value)}>
                            <View style={{ left: 4 }}>
                                <Checkbox
                                    checked={selected.includes(m.value)}
                                    onChange={() => toggle(m.value)}
                                />
                            </View>
                            <View style={MAINS.field}>
                                <Text style={MAINS.h5}>{m.label}</Text>
                                <Text style={MAINS.h6}>{m.hint}</Text>
                            </View>
                            <Icon size={24} color={COLORS.muted} strokeWidth={1.8} style={{ right: 4 }} />
                        </Pressable>
                    );
                })}
                {!!error && <Text style={[MAINS.span, { color: COLORS.badge }]}>{error}</Text>}
            </ScrollView>

            <View style={[MAINS.bottomBar, { paddingBottom: insets.bottom + 12 }]}>
                <Button title="Enregistrer" style={MAINS.field} loading={loading} onPress={submit} />
            </View>
        </View>
    );
}

export default function SellerPayments() {
    return (
        <ShopGate title="Paiements">
            {(shop, setShop) => <PaymentsForm shop={shop} onSaved={setShop} />}
        </ShopGate>
    );
}