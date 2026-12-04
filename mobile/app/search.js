import { View, Text, Pressable, TextInput } from "react-native";
import { useState } from "react";
import { MAINS } from "@/constant/main";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { MoveLeft, Search, X } from "lucide-react-native";
import { useHandleBack } from "@/hooks/useHandleBack";
import { COLORS } from "@/constant/theme";

export default function SearchScreen() {
    const insets = useSafeAreaInsets();
    const [query, setQuery] = useState("");
    const HandleBack = useHandleBack();

    const submit = () => {
        const q = query.trim();
        if (!q) return;

        // CONFIGURE PLUS TARD
        // return router.push({ pathname: "/resultats", params: { q } });
    }
    return (
        <View style={MAINS.container}>
            <View style={[MAINS.top, { paddingTop: insets.top + 10 }]}>
                <View style={[MAINS.search, MAINS.field]}>
                    <Pressable onPress={HandleBack}>
                        <MoveLeft size={22} color={COLORS.secondary} />
                    </Pressable>
                    <View style={MAINS.separateur} />
                    <Search size={20} color={COLORS.secondary} />
                    <TextInput
                        style={MAINS.input}
                        value={query}
                        onChangeText={setQuery}
                        onSubmitEditing={submit}
                        placeholder="Recherche sur voloo"
                        returnKeyType="search"
                        autoFocus
                        placeholderTextColor={COLORS.secondary}
                    />
                    {query.length > 0 && (
                        <Pressable onPress={() => setQuery("")} hitSlop={8}>
                            <X size={20} color={COLORS.secondary} />
                        </Pressable>
                    )}
                </View>
            </View>
            <Text style={MAINS.searchText}>Tape le nom d'un produit</Text>
        </View>
    )
}