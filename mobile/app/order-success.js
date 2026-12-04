import { Text, View } from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Check } from "lucide-react-native";
import { MAINS } from "@/constant/main";
import Button from "@/components/ui/button";
import { useOrders } from "@/context/orderContext";
import { COLORS } from "@/constant/theme";
import { statusMessage } from "@/constant/orderStatus";

export default function OrderSuccess() {
    const { id } = useLocalSearchParams();
    const router = useRouter();
    const insets = useSafeAreaInsets();
    const { getOrder } = useOrders();
    const order = getOrder(id);
    const pending = order?.subOrders.some((s) => s.status === "awaiting_payment");

    return (
        <View style={[MAINS.container, { paddingTop: insets.top, paddingBottom: insets.bottom + 16 }]}>
            <View style={MAINS.successBox}>
                <View style={MAINS.successCircle}>
                    <Check size={44} color={COLORS.white} strokeWidth={3} />
                </View>
                <Text style={MAINS.emptyText}>Commande enregistrée !</Text>
                <Text style={MAINS.h4}>Numéro de commande : #{order?.number}</Text>

                {order?.subOrders.map((s) => (
                    <View key={s.shop.id ?? "none"} style={[MAINS.addrCard, { alignSelf: "stretch" }]}>
                        <Text style={MAINS.small}>{s.shop.name}</Text>
                        <Text style={MAINS.h6}>{statusMessage(s)}</Text>
                    </View>
                ))}

                <View style={{ alignSelf: "stretch", gap: 10, marginTop: 8 }}>
                    {pending && (
                        <Button
                            title="Payer maintenant"
                            onPress={() =>
                                router.replace({ pathname: "/payment", params: { id } })}
                        />
                    )}
                    <Button
                        title="Continuer mes achats"
                        variant={pending ? "outline" : "primary"}
                        onPress={() => router.replace("/")}
                    />
                    <Button
                        title="Voir mes commandes"
                        variant="outline"
                        onPress={() => router.replace(`/order/${id}`)}
                    />
                </View>
            </View>
        </View>
    );
}