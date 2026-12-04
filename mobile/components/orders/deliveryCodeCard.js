import { useCallback, useEffect, useState } from "react";
import { Pressable, Text, View } from "react-native";
import QRCode from "react-native-qrcode-svg";
import { MAINS } from "@/constant/main";
import { COLORS } from "@/constant/theme";
import Loader from "@/components/ui/loader";
import { getErrorMessage } from "@/services/api";
import { fetchDeliveryCode } from "@/services/deliveryCode";

export default function DeliveryCodeCard({ orderId, parcelId }) {
    const [data, setData] = useState(null);
    const [error, setError] = useState(null);

    const load = useCallback(async () => {
        try {
            setData(await fetchDeliveryCode(orderId, parcelId));
            setError(null);
        } catch (err) {
            setError(err);
        }
    }, [orderId, parcelId]);

    useEffect(() => {
        load();
    }, [load]);

    // 409 : ce colis n'a pas de code (livraison par transporteur externe), rien à afficher
    if (error?.status === 409) return null;

    if (error) {
        return (
            <View style={[MAINS.addrCard, MAINS.gap]}>
                <Text style={MAINS.span}>{getErrorMessage(error)}</Text>
                <Pressable onPress={load}>
                    <Text style={MAINS.authLink}>Réessayer</Text>
                </Pressable>
            </View>
        );
    }

    if (!data) return <Loader size="small" />;

    return (
        <View style={[MAINS.addrCard, MAINS.gap, { alignItems: "center", borderColor: COLORS.orange }]}>
            <Text style={MAINS.h5}>Code de livraison</Text>
            <Text style={[MAINS.span, { textAlign: "center" }]}>
                Montrez ce code au livreur quand il vous remet le colis. Ne le donnez pas avant.
            </Text>
            <QRCode value={data.qr} size={180} />
            <Text style={[MAINS.h1, { letterSpacing: 6 }]}>{data.code}</Text>
        </View>
    );
}