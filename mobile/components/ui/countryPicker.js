import { useMemo, useState } from "react";
import { FlatList, Modal, Pressable, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Check, ChevronDown, Globe, Search } from "lucide-react-native";
import { MAINS } from "@/constant/main";
import { COLORS } from "@/constant/theme";
import Input from "@/components/ui/input";
import ButtonClose from "@/components/ui/close";
import EmptyState from "@/components/ui/emptyState";

export default function CountryPicker({ countries, value, onSelect, deliversFirst = false }) {
    const insets = useSafeAreaInsets();
    const [open, setOpen] = useState(false);
    const [query, setQuery] = useState("");

    const selected = countries.find((c) => c.code === value);

    const data = useMemo(() => {
        const q = query.trim().toLowerCase();
        const list = q
            ? countries.filter((c) => c.name.toLowerCase().includes(q) || c.code.toLowerCase() === q)
            : countries;
        return deliversFirst ? [...list].sort((a, b) => Number(!!b.delivers) - Number(!!a.delivers)) : list;
    }, [countries, query, deliversFirst]);

    const close = () => {
        setOpen(false);
        setQuery("");
    };

    const pick = (code) => {
        onSelect(code);
        close();
    };

    return (
        <>
            <Pressable onPress={() => setOpen(true)}>
                <View pointerEvents="none">
                    <Input
                        icon={Globe}
                        placeholder="Pays"
                        value={selected?.name.trim() ?? value ?? ""}
                        editable={false}
                        RightIcon={ChevronDown}
                    />
                </View>
            </Pressable>

            <Modal visible={open} animationType="slide" transparent onRequestClose={close}>
                <View style={MAINS.backdrop}>
                    <Pressable style={MAINS.field} onPress={close} />
                    <View style={[MAINS.sheet, { paddingBottom: insets.bottom + 8 }]}>
                        <View style={{ marginBottom: 25 }}>
                            <ButtonClose style={{ backgroundColor: COLORS.gray }} onPress={close} />
                        </View>

                        <View style={{ paddingHorizontal: 16 }}>
                            <Input
                                icon={Search}
                                placeholder="Rechercher un pays"
                                value={query}
                                onChangeText={setQuery}
                            />
                            <FlatList
                                data={data}
                                keyExtractor={(c) => c.code}
                                showsVerticalScrollIndicator={false}
                                keyboardShouldPersistTaps="handled"
                                ListEmptyComponent={
                                    <EmptyState text="Aucun pays trouvé" style={{ paddingVertical: 40 }} />
                                }
                                renderItem={({ item }) => (
                                    <Pressable
                                        style={[MAINS.menuItem, MAINS.menuItemBorder]}
                                        onPress={() => pick(item.code)}
                                    >
                                        <View style={MAINS.field}>
                                            <Text style={MAINS.small}>{item.name.trim()}</Text>
                                            <Text style={MAINS.span}>{item.code} {item.dial}</Text>
                                            {deliversFirst && item.delivers && (
                                                <Text style={[MAINS.span, { color: COLORS.green }]}>
                                                    Livraison disponible
                                                </Text>
                                            )}
                                        </View>
                                        {item.code === value && <Check size={20} color={COLORS.orange} />}
                                    </Pressable>
                                )}
                            />
                        </View>
                    </View>
                </View>
            </Modal>
        </>
    );
}