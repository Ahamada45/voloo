import { useMemo, useState } from "react";
import { FlatList, Modal, Pressable, Text, View, useWindowDimensions } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Check, Search } from "lucide-react-native";
import { MAINS } from "@/constant/main";
import { COLORS } from "@/constant/theme";
import Button from "@/components/ui/button";
import ButtonClose from "@/components/ui/close";
import Input from "@/components/ui/input";

// À afficher seulement quand il est ouvert : {open && <CountryMultiPicker ... />}
export default function CountryMultiPicker({ countries, selected, disabled = [], onConfirm, onClose }) {
    const insets = useSafeAreaInsets();
    const { height } = useWindowDimensions();
    const [query, setQuery] = useState("");
    const [draft, setDraft] = useState(selected);

    const data = useMemo(() => {
        const q = query.trim().toLowerCase();
        return q ? countries.filter((c) => c.name.toLowerCase().includes(q)) : countries;
    }, [countries, query]);

    const toggle = (code) => setDraft((d) => (d.includes(code) ? d.filter((c) => c !== code) : [...d, code]));

    return (
        <Modal visible animationType="slide" transparent onRequestClose={onClose}>
            <View style={MAINS.backdrop}>
                <Pressable style={MAINS.field} onPress={onClose} />
                <View style={[MAINS.sheet, { paddingBottom: insets.bottom + 8 }]}>
                    <View style={{ marginBottom: 12 }}>
                        <ButtonClose style={{ backgroundColor: COLORS.gray }} onPress={onClose} />
                    </View>

                    <View style={{ paddingHorizontal: 16, gap: 8 }}>
                        <Input icon={Search} placeholder="Rechercher un pays" value={query} onChangeText={setQuery} />

                        <View style={{ maxHeight: height * 0.5 }}>
                            <FlatList
                                data={data}
                                keyExtractor={(c) => c.code}
                                keyboardShouldPersistTaps="handled"
                                showsVerticalScrollIndicator={false}
                                renderItem={({ item }) => {
                                    const taken = disabled.includes(item.code);
                                    return (
                                        <Pressable
                                            disabled={taken}
                                            style={[MAINS.menuItem, MAINS.menuItemBorder, taken && { opacity: 0.4 }]}
                                            onPress={() => toggle(item.code)}
                                        >
                                            <View style={MAINS.field}>
                                                <Text style={MAINS.small}>{item.name}</Text>
                                                {taken && <Text style={MAINS.span}>Déjà dans une autre zone</Text>}
                                            </View>
                                            {draft.includes(item.code) && <Check size={20} color={COLORS.orange} />}
                                        </Pressable>
                                    );
                                }}
                            />
                        </View>

                        <Button title={`Valider (${draft.length})`} onPress={() => onConfirm(draft)} />
                    </View>
                </View>
            </View>
        </Modal>
    );
}