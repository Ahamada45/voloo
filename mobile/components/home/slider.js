import { View, Text, useWindowDimensions, Image, FlatList } from "react-native";
import { useEffect, useRef, useState } from "react";
import { MAINS } from "@/constant/main";

export default function Slider({ data = [], interval = 4000 }) {
    const { width } = useWindowDimensions();
    const listRef = useRef(null);
    const [index, setIndex] = useState(0);

    // DEFILE AUTOMATIQUE
    useEffect(() => {
        if (data.length < 2) return;
        const timer = setTimeout(() => {
            const next = (index + 1) % data.length;
            listRef.current?.scrollToOffset({ offset: next * width, animated: true });
            setIndex(next);
        }, interval);
        return () => clearTimeout(timer);
    }, [index, data.length, interval, width]);

    const renderItem = ({ item }) => (
        <View style={{ width, paddingHorizontal: 16 }}>
            <View
                style={[MAINS.card, { backgroundColor: item.color }]}
            >
                {item.image ? (
                    <Image source={item.image} style={MAINS.image} resizeMethod="cover" />
                ) : (
                    <View style={MAINS.textBox}>
                        <Text style={MAINS.titles}>{item.title}</Text>
                        <Text style={MAINS.subtitle}>{item.subtitle}</Text>
                    </View>
                )}
            </View>
        </View>
    );


    return (
        <View>
            <FlatList
                ref={listRef}
                data={data}
                keyExtractor={(item) => item.id}
                renderItem={renderItem}
                horizontal
                pagingEnabled
                showsHorizontalScrollIndicator={false}
            />
            <View style={MAINS.dots}>
                {data.map((item, i) => (
                    <View key={item.id} style={[MAINS.dot, i === index && MAINS.dotActive]} />
                ))}
            </View>
        </View>
    )
}