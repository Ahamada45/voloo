import { useState } from "react";
import { View, Image } from "react-native";
import { MAINS } from "@/constant/main";


export default function LoadingImage({
    source,
    style,
    resizeMode = "contain",
    fallback = null,
}) {
    const isRemote = typeof source === "string" || !!source?.uri;
    const [loading, setLoading] = useState(isRemote);
    const [failed, setFailed] = useState(false);

    if (!source || failed) return fallback;

    return (
        <View style={style}>
            <Image
                source={typeof source === "string" ? { uri: source } : source}
                style={MAINS.image}
                resizeMode={resizeMode}
                onLoadEnd={() => setLoading(false)}
                onError={() => setFailed(true)}
            />
        </View>
    );
}