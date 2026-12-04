import { useState } from "react";
import { FlatList, Modal, Pressable, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Check, ChevronDown, Coins } from "lucide-react-native";
import { MAINS } from "@/constant/main";
import { COLORS } from "@/constant/theme";
import { CURRENCIES, currencyLabel } from "@/constant/currencies";
import Input from "@/components/ui/input";
import ButtonClose from "@/components/ui/close";

export default function CurrencySelect({ value, onSelect, error }) {
    const insets = useSafeAreaInsets();
    const [open, setOpen] = useState(false);

    const close = () => setOpen(false);

    const pick = (code) => {
        onSelect(code);
        close();
    };

    return (
        <>
            <Pressable onPress={() => setOpen(true)}>
                <View pointerEvents="none">
                    <Input
                        icon={Coins}
                        placeholder="Choisir une devise"
                        value={value ? currencyLabel(value) : ""}
                        editable={false}
                        RightIcon={ChevronDown}
                        error={error}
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
                            <FlatList
                                data={CURRENCIES}
                                keyExtractor={(c) => c}
                                showsVerticalScrollIndicator={false}
                                keyboardShouldPersistTaps="handled"
                                renderItem={({ item }) => (
                                    <Pressable
                                        style={[MAINS.menuItem, MAINS.menuItemBorder]}
                                        onPress={() => pick(item)}
                                    >
                                        <View style={MAINS.field}>
                                            <Text style={MAINS.small}>{currencyLabel(item)}</Text>
                                        </View>
                                        {item === value && <Check size={20} color={COLORS.orange} />}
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