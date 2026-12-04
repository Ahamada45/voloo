import { useEffect, useRef, useState } from "react";
import { FlatList, Pressable, Text, View, useWindowDimensions } from "react-native";
import { Expand, ShoppingBag, Star } from "lucide-react-native";
import { MAINS } from "@/constant/main";
import { COLORS } from "@/constant/theme";
import LoadingImage from "@/components/ui/loadingImage";
import ImageViewer from "@/components/product/imageViewer";

const THUMB = 60;

export default function Gallery({ images = [], index = 0, onIndexChange, badge = null }) {
    const { width } = useWindowDimensions();
    const listRef = useRef(null);
    const stripRef = useRef(null);
    const [viewer, setViewer] = useState(false);

    useEffect(() => {
        if (images.length === 0 || index >= images.length) return;
        listRef.current?.scrollToOffset({ offset: index * width, animated: true });
        stripRef.current?.scrollToIndex({ index, animated: true, viewPosition: 0.5 });
    }, [index]);

    const placeholder = (
        <View style={[{ width, height: width * 0.64, }, MAINS.boxIcon]}>
            <ShoppingBag size={64} color={COLORS.muted} />
        </View>
    );

    if (images.length === 0) {
        return (
            <View
                style={[MAINS.detailImage, {
                    width,
                    height: width * 0.64,
                }]}
            >
                <ShoppingBag size={64} color={COLORS.muted} />
            </View>
        );
    }

    return (
        <View>
            <View style={[MAINS.detailImage, { height: width * 0.98 }]}>
                <FlatList
                    ref={listRef}
                    data={images}
                    style={{ width }}
                    keyExtractor={(_, i) => String(i)}
                    horizontal
                    pagingEnabled
                    showsHorizontalScrollIndicator={false}
                    initialNumToRender={images.length}
                    windowSize={images.length + 1}
                    removeClippedSubviews={false}
                    getItemLayout={(_, i) => ({ length: width, offset: width * i, index: i })}
                    onMomentumScrollEnd={(e) => onIndexChange?.(Math.round(e.nativeEvent.contentOffset.x / width))}
                    renderItem={({ item }) => (
                        <LoadingImage source={item} style={{ width, height: width }} fallback={placeholder} />
                    )}
                />
                {!!badge && (
                    <View style={[MAINS.vendBage, MAINS.cartMetaRow]}>
                        <Star size={12} color={COLORS.white} fill={COLORS.white} />
                        <Text style={MAINS.badgeText}>{badge}</Text>
                    </View>
                )}
                <Pressable
                    style={[MAINS.cercle, MAINS.zoom]}
                    onPress={() => setViewer(true)}
                    hitSlop={6}
                >
                    <Expand size={20} color={COLORS.white} />
                </Pressable>
            </View>

            {images.length > 1 && (
                <View style={MAINS.ordBanner}>
                    <FlatList
                        ref={stripRef}
                        data={images}
                        horizontal
                        showsHorizontalScrollIndicator={false}
                        style={{ flex: 1 }}
                        keyExtractor={(_, i) => String(i)}
                        getItemLayout={(_, i) => ({ length: THUMB, offset: THUMB * i, index: i })}
                        renderItem={({ item, index: i }) => (
                            <Pressable
                                onPress={() => onIndexChange?.(i)}
                                style={[MAINS.thumb, i === index && MAINS.thumbOn, { marginRight: 8 }]}
                            >
                                <LoadingImage
                                    source={item}
                                    resizeMode="cover"
                                    style={MAINS.image}
                                />
                            </Pressable>
                        )}
                    />
                    <View style={MAINS.pill}>
                        <Text style={MAINS.label}>{index + 1}/{images.length}</Text>
                    </View>
                </View>
            )}
            <ImageViewer
                visible={viewer}
                images={images}
                startIndex={index}
                onIndexChange={onIndexChange}
                onClose={() => setViewer(false)}
            />
        </View>
    );
}