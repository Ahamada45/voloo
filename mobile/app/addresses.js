import { FlatList, Pressable, Text, View } from "react-native";
import { useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Briefcase, Home, MapPin, Pencil, Plus, Trash2 } from "lucide-react-native";
import { MAINS } from "@/constant/main";
import { COLORS } from "@/constant/theme";
import { MESSAGES } from "@/constant/messages";
import Header from "@/components/navs/header";
import Button from "@/components/ui/button";
import EmptyState from "@/components/ui/emptyState";
import { useAddresses } from "@/context/addressContext";
import { useConfirm, useToast } from "@/context/feedbackContext";
import { getCountry } from "@/constant/countries";

const ICONS = { Domicile: Home, Travail: Briefcase, Autre: MapPin };
const M = MESSAGES.address;

export default function Addresses() {
    const router = useRouter();
    const insets = useSafeAreaInsets();
    const toast = useToast();
    const confirm = useConfirm();
    const { addresses, remove, setDefault } = useAddresses();

    const handleDelete = async (a) => {
        const ok = await confirm({
            title: M.confirmDelete.title,
            message: M.confirmDelete.message,
            confirmLabel: M.confirmDelete.confirm,
            destructive: true,
        });
        if (!ok) return;
        try {
            await remove(a.id);
            toast.success(M.deleted);
        } catch (err) {
            toast.error(err.message);
        }
    };

    const handleDefault = async (a) => {
        try {
            await setDefault(a.id);
            toast.success(M.defaultSet);
        } catch (err) {
            toast.error(err.message);
        }
    }

    return (
        <View style={MAINS.container}>
            <Header showBack title="Adresses de livraison" />

            <FlatList
                data={addresses}
                keyExtractor={(a) => a.id}
                contentContainerStyle={[MAINS.cartList, addresses.length === 0 && { flexGrow: 1 }]}
                showsVerticalScrollIndicator={false}
                renderItem={({ item: a }) => {
                    const Icon = ICONS[a.label] ?? MapPin;
                    return (
                        <View style={MAINS.addrCard}>
                            <View style={MAINS.addrHead}>
                                <View style={[MAINS.cartMetaRow, { backgroundColor: COLORS.light, flexShrink: 1 }]}>
                                    <Icon size={14} color={COLORS.orange} />
                                    <Text style={[MAINS.label, { color: COLORS.orange }]}>{a.label}</Text>
                                </View>
                                {a.isDefault && (
                                    <View style={MAINS.cartMetaRow}>
                                        <Text style={[MAINS.h2, { fontWeight: "500" }]}>Par défaut</Text>
                                    </View>
                                )}
                            </View>

                            <Text style={MAINS.h5}>{a.name}</Text>
                            <Text style={MAINS.h6}>{a.phone}</Text>
                            <Text style={MAINS.h6}>{a.street}{a.details ? `, ${a.details}` : ""}</Text>
                            <Text style={MAINS.h6}>{a.city}, {getCountry(a.country)?.name ?? "Maroc"}</Text>

                            <View style={[MAINS.row, { marginTop: 10 }]}>
                                {!a.isDefault ? (
                                    <Pressable
                                        style={MAINS.cartMetaRow}
                                        onPress={() => handleDefault(a)}>
                                        <Text style={{ color: COLORS.inactive }}>Définir par défaut</Text>
                                    </Pressable>
                                ) : <View />}
                                <View style={[MAINS.dialogActions, { marginTop: 0 }]}>
                                    <Pressable
                                        style={[MAINS.menuIcon, { borderRadius: 18, }]}
                                        hitSlop={6}
                                        onPress={() => router.push({ pathname: "/address-form", params: { id: a.id } })}
                                    >
                                        <Pencil size={16} color={COLORS.dark} />
                                    </Pressable>
                                    <Pressable
                                        style={[MAINS.menuIcon, { borderRadius: 18, }]}
                                        hitSlop={6}
                                        onPress={() => handleDelete(a)}
                                    >
                                        <Trash2 size={16} color={COLORS.badge} />
                                    </Pressable>
                                </View>
                            </View>
                        </View>
                    );
                }}
                ListEmptyComponent={
                    <EmptyState
                        icon={MapPin}
                        title="Aucune adresse"
                        text="Ajoutez une adresse pour être livré plus vite."
                    />
                }
            />

            <View style={[MAINS.bottomBar, { paddingBottom: insets.bottom + 12 }]}>
                <Button
                    title="Ajouter une adresse"
                    icon={Plus}
                    style={{ flex: 1 }}
                    onPress={() => router.push("/address-form")} />
            </View>
        </View>
    );
}