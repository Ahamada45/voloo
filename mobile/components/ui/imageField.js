import { useState } from "react";
import { Pressable, Text, View } from "react-native";
import * as ImagePicker from "expo-image-picker";
import { ImagePlus, X } from "lucide-react-native";
import { MAINS } from "@/constant/main";
import { COLORS } from "@/constant/theme";
import LoadingImage from "@/components/ui/loadingImage";
import { useToast } from "@/context/feedbackContext";
import { uploadImage } from "@/services/uploads";
import Loader from "@/components/ui/loader";

export default function ImageField({ label, value, onChange, purpose, aspect = [1, 1], round = false, hint }) {
    const toast = useToast();
    const [uploading, setUploading] = useState(false);

    const pick = async () => {
        const result = await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ["images"],
            allowsEditing: true,
            aspect,
            quality: 0.7,
            base64: true,
        });
        if (result.canceled) return;

        const asset = result.assets[0];
        if (!asset.base64) {
            toast.error("Image illisible, essayez-en une autre.");
            return;
        }

        setUploading(true);
        try {
            const dataUri = `data:${asset.mimeType ?? "image/jpeg"};base64,${asset.base64}`;
            onChange(await uploadImage(dataUri, purpose));
        } catch (err) {
            toast.error(err.message);
        } finally {
            setUploading(false);
        }
    };

    const box = round
        ? { width: 96, aspectRatio: 1, borderRadius: 48 }
        : { width: "100%", aspectRatio: aspect[0] / aspect[1], borderRadius: 12 };

    return (
        <View style={{ gap: 6 }}>
            {!!label && <Text style={MAINS.h4}>{label}</Text>}

            <Pressable
                onPress={pick}
                disabled={uploading}
                style={[MAINS.boxs, box]}
            >
                {value ? (
                    <LoadingImage source={value} style={MAINS.image} />
                ) : (
                    <View style={MAINS.center}>
                        <ImagePlus size={24} color={COLORS.inactive} />
                        <Text style={MAINS.span}>Ajouter</Text>
                    </View>
                )}
                {uploading && (<Loader size="small" />)}
            </Pressable>

            {!!value && !uploading && (
                <Pressable
                    style={[MAINS.maps, { marginBottom: 0 }]}
                    hitSlop={8}
                    onPress={() => onChange(null)}
                >
                    <X size={14} color={COLORS.badge} />
                    <Text style={[MAINS.span, { color: COLORS.badge }]}>Retirer</Text>
                </Pressable>
            )}
            {!!hint && <Text style={MAINS.span}>{hint}</Text>}
        </View>
    );
}
