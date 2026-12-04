import { useEffect, useRef, useState } from "react";
import { FlatList, Modal, Pressable, ScrollView, Text, View, useWindowDimensions } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { X } from "lucide-react-native";
import LoadingImage from "@/components/ui/loadingImage";
import { MAINS } from "@/constant/main";
import { COLORS } from "@/constant/theme";

const ZOOM = 2.5;

function ZoomPage({ source, width, height, onZoomChange }) {
    const [zoomed, setZoomed] = useState(false);
    const lastTap = useRef(0);
    const hRef = useRef(null);
    const vRef = useRef(null);
    const scale = zoomed ? ZOOM : 1;

    useEffect(() => {
        onZoomChange(zoomed);
        if (zoomed) {
            setTimeout(() => {
                hRef.current?.scrollTo({ x: (width * ZOOM - width) / 2, animated: false });
                vRef.current?.scrollTo({ y: (height * ZOOM - height) / 2, animated: false });
            }, 0);
        }
    }, [zoomed]);

    const onPress = () => {
        const now = Date.now();
        if (now - lastTap.current < 280) {
            setZoomed((z) => !z);
            lastTap.current = 0;
        } else {
            lastTap.current = now;
        }
    };

    return (
        <ScrollView
            ref={hRef}
            horizontal
            scrollEnabled={zoomed}
            bounces={false}
            showsHorizontalScrollIndicator={false}
            style={{ width, height }}
            contentContainerStyle={{ width: width * scale }}
        >
            <ScrollView
                ref={vRef}
                nestedScrollEnabled
                scrollEnabled={zoomed}
                bounces={false}
                showsVerticalScrollIndicator={false}
                style={{ width: width * scale, height }}
                contentContainerStyle={{ height: height * scale }}
            >
                <Pressable
                    onPress={onPress}
                    style={{ width: width * scale, height: height * scale }}>
                    <LoadingImage
                        source={source}
                        resizeMode="contain"
                        style={MAINS.image}
                    />
                </Pressable>
            </ScrollView>
        </ScrollView>
    );
}

export default function ImageViewer({ visible, images = [], startIndex = 0, onIndexChange, onClose }) {
    const { width, height } = useWindowDimensions();
    const insets = useSafeAreaInsets();
    const [index, setIndex] = useState(startIndex);
    const [locked, setLocked] = useState(false);

    useEffect(() => {
        if (visible) setIndex(startIndex);
    }, [visible]);

    return (
        <Modal
            visible={visible}
            animationType="fade"
            statusBarTranslucent
            onRequestClose={onClose}
        >
            <View style={[MAINS.container, { backgroundColor: COLORS.dark }]}>
                <FlatList
                    data={images}
                    horizontal
                    pagingEnabled
                    scrollEnabled={!locked}
                    showsHorizontalScrollIndicator={false}
                    initialScrollIndex={startIndex}
                    keyExtractor={(_, i) => String(i)}
                    getItemLayout={(_, i) => ({ length: width, offset: width * i, index: i })}
                    onMomentumScrollEnd={(e) => {
                        const i = Math.round(e.nativeEvent.contentOffset.x / width);
                        setIndex(i);
                        onIndexChange?.(i);
                    }}
                    renderItem={({ item }) => (
                        <ZoomPage
                            source={item}
                            width={width}
                            height={height}
                            onZoomChange={setLocked}
                        />
                    )}
                />

                <View
                    pointerEvents="box-none"
                    style={[MAINS.zoomModal, { top: insets.top + 8, }]}
                >
                    <Pressable
                        onPress={onClose}
                        hitSlop={8}
                        style={[
                            MAINS.cercle,
                            { backgroundColor: "rgba(255,255,255,0.18)" }
                        ]}
                    >
                        <X size={20} color={COLORS.white} />
                    </Pressable>
                    {images.length > 1 && (
                        <Text style={MAINS.btnText}>{index + 1}/{images.length}</Text>
                    )}
                    <View style={{ width: 40 }} />
                </View>

                {!locked && (
                    <Text
                        pointerEvents="none"
                        style={{
                            position: "absolute",
                            bottom: insets.bottom + 16,
                            alignSelf: "center",
                            color: "rgba(255,255,255,0.6)",
                            fontSize: 12
                        }}
                    >
                        Double appui pour zoomer
                    </Text>
                )}
            </View>
        </Modal>
    );
}