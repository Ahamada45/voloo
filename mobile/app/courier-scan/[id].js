import { useRef, useState } from "react";
import { Text, View } from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { CameraView, useCameraPermissions } from "expo-camera";
import { MAINS } from "@/constant/main";
import { COLORS } from "@/constant/theme";
import Button from "@/components/ui/button";
import Input from "@/components/ui/input";
import Loader from "@/components/ui/loader";
import CourierGate from "@/components/courier/courierGate";
import { useToast } from "@/context/feedbackContext";
import { confirmCourierDelivery } from "@/services/courier";

const QR = /^voloo:([a-f\d]{24}):(\d{6})$/i;

function Scanner() {
    const { id } = useLocalSearchParams();
    const router = useRouter();
    const insets = useSafeAreaInsets();
    const toast = useToast();
    const [permission, requestPermission] = useCameraPermissions();
    const [manual, setManual] = useState(false);
    const [code, setCode] = useState("");
    const [busy, setBusy] = useState(false);
    const locked = useRef(false);

    const unlockLater = (ms) => setTimeout(() => { locked.current = false; }, ms);

    const submit = async (value) => {
        if (locked.current) return;
        locked.current = true;
        setBusy(true);
        try {
            await confirmCourierDelivery(id, value);
            toast.success("Livraison confirmée.");
            router.back();
        } catch (err) {
            toast.error(err.message);
            unlockLater(1500);
        } finally {
            setBusy(false);
        }
    };

    const onScanned = ({ data }) => {
        if (locked.current) return;
        const m = QR.exec(data);
        if (!m || m[1].toLowerCase() !== String(id).toLowerCase()) {
            locked.current = true;
            toast.error("Ce QR code n'est pas celui de ce colis.");
            unlockLater(2000);
            return;
        }
        submit(m[2]);
    };

    if (manual) {
        return (
            <View style={MAINS.field}>
                <View style={[MAINS.cartList, MAINS.gap, MAINS.field,]}>
                    <Text style={MAINS.span}>Demandez au client le code à 6 chiffres affiché dans sa commande.</Text>
                    <Input
                        placeholder="Code à 6 chiffres"
                        keyboardType="number-pad"
                        value={code}
                        onChangeText={(v) => setCode(v.replace(/\D/g, "").slice(0, 6))}
                        searchStyle={{ backgroundColor: COLORS.border }}
                    />
                </View>
                <View style={[MAINS.boxBar, MAINS.gap, { paddingBottom: insets.bottom + 12 }]}>
                    <Button
                        title="Confirmer la livraison"
                        loading={busy}
                        disabled={code.length !== 6}
                        onPress={() => submit(code)}
                    />
                    <Button title="Scanner le QR code" variant="outline" onPress={() => setManual(false)} />
                </View>
            </View>
        );
    }

    if (!permission) return <Loader size="small" />;

    return (
        <View style={MAINS.field}>
            {permission.granted ? (
                <CameraView
                    style={MAINS.field}
                    facing="back"
                    barcodeScannerSettings={{ barcodeTypes: ["qr"] }}
                    onBarcodeScanned={onScanned}
                />
            ) : (
                <View style={[MAINS.cartList, MAINS.gap, MAINS.field]}>
                    <Text style={MAINS.span}>L'accès à la caméra est nécessaire pour scanner le QR code du client.</Text>
                    <Button title="Autoriser la caméra" onPress={requestPermission} />
                </View>
            )}
            <View style={[MAINS.boxBar, MAINS.gap, { paddingBottom: insets.bottom + 12 }]}>
                <Text style={[MAINS.span, { textAlign: "center" }]}>
                    Scannez le QR code affiché sur le téléphone du client.
                </Text>
                <Button title="Saisir le code" variant="outline" onPress={() => setManual(true)} />
            </View>
        </View>
    );
}

export default function CourierScan() {
    return (
        <CourierGate title="Confirmer la livraison">
            <Scanner />
        </CourierGate>
    );
}