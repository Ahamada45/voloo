import { useState } from "react";
import { KeyboardAvoidingView, Pressable, ScrollView, Text, View } from "react-native";
import { useLocalSearchParams } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Briefcase, Building2, Home, Info, MapPin, UserRound } from "lucide-react-native";
import { MAINS } from "@/constant/main";
import { COLORS } from "@/constant/theme";
import { MESSAGES } from "@/constant/messages";
import Header from "@/components/navs/header";
import Button from "@/components/ui/button";
import Input from "@/components/ui/input";
import PhoneInput from "@/components/ui/phoneInput";
import Checkbox from "@/components/ui/checkbox";
import CountryPicker from "@/components/ui/countryPicker";
import { useAddresses } from "@/context/addressContext";
import { useAuth } from "@/context/authContext";
import { useToast } from "@/context/feedbackContext";
import { useCountries } from "@/hooks/useCountries";
import { useHandleBack } from "@/hooks/useHandleBack";
import { isPhoneValid } from "@/utils/validators";
import { DEFAULT_COUNTRY, stripDial } from "@/constant/countries";

const LABELS = [
    { name: "Domicile", icon: Home },
    { name: "Travail", icon: Briefcase },
    { name: "Autre", icon: MapPin },
];
const M = MESSAGES.address;

export default function AddressForm() {
    const { id } = useLocalSearchParams();
    const insets = useSafeAreaInsets();
    const handleBack = useHandleBack();
    const toast = useToast();
    const { user } = useAuth();
    const { addresses, add, update } = useAddresses();
    const { countries, getCountry } = useCountries();
    const [loading, setLoading] = useState(false);

    const editing = id ? addresses.find((a) => a.id === id) : null;

    const [form, setForm] = useState(() => ({
        label: editing?.label ?? "Domicile",
        name: editing?.name ?? user?.name ?? "",
        country: editing?.country ?? DEFAULT_COUNTRY.code,
        phone: stripDial(editing?.phone ?? user?.phone ?? ""),
        city: editing?.city ?? "",
        street: editing?.street ?? "",
        postal: editing?.postal ?? "",
        isDefault: editing?.isDefault ?? false,
    }));
    const [errors, setErrors] = useState({});
    const country = getCountry(form.country) ?? DEFAULT_COUNTRY;

    const set = (key) => (value) => setForm((f) => ({ ...f, [key]: value }));

    const submit = async () => {
        const e = {};
        if (form.name.trim().length < 2) e.name = "Entrez le nom du destinataire";
        if (!isPhoneValid(form.phone, country)) e.phone = "Numéro de téléphone invalide";
        if (form.city.trim().length < 2) e.city = "Entrez la ville";
        if (form.street.trim().length < 5) e.street = "Entrez une adresse complète";
        setErrors(e);
        if (Object.keys(e).length) return;

        const data = {
            label: form.label,
            name: form.name.trim(),
            country: form.country.trim(),
            phone: country.dial + form.phone.replace(/[\s.-]/g, "").replace(/^0/, ""),
            city: form.city.trim(),
            street: form.street.trim(),
            postal: form.postal.trim(),
            isDefault: form.isDefault,
        };

        setLoading(true);
        try {
            if (editing) {
                await update(editing.id, data);
                toast.success(M.updated);
            } else {
                await add(data);
                toast.success(M.saved);
            }
            handleBack();
        } catch (err) {
            toast.error(err.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <View style={MAINS.container}>
            <Header
                showBack
                title={
                    editing ? "Modifier l'adresse"
                        : "Nouvelle adresse"
                }
            />

            <KeyboardAvoidingView style={MAINS.field} behavior="padding">
                <ScrollView
                    contentContainerStyle={[MAINS.cartList, MAINS.gap, { backgroundColor: COLORS.white, marginTop: 10 }]}
                    keyboardShouldPersistTaps="handled"
                    showsVerticalScrollIndicator={false}>
                    <View style={MAINS.optionRow}>
                        {LABELS.map(({ name, icon: Icon }) => {
                            const active = form.label === name;
                            return (
                                <Pressable
                                    key={name}
                                    style={[MAINS.optionChip, active && MAINS.optionChipActive]}
                                    onPress={() => set("label")(name)}
                                >
                                    <Icon size={16} color={active ? COLORS.white : COLORS.dark} />
                                    <Text style={[MAINS.optionChipText, active && MAINS.optionChipTextActive]}>{name}</Text>
                                </Pressable>
                            );
                        })}
                    </View>

                    <Input
                        icon={UserRound}
                        placeholder="Nom du destinataire"
                        value={form.name}
                        onChangeText={set("name")}
                        error={errors.name}
                        autoCapitalize="words"
                    />
                    <CountryPicker
                        countries={countries}
                        value={form.country}
                        onSelect={set("country")}
                        deliversFirst
                    />
                    <PhoneInput
                        country={country}
                        locked
                        value={form.phone}
                        onChangeText={set("phone")}
                        error={errors.phone}
                    />
                    <Input
                        icon={Building2}
                        placeholder="Ville"
                        value={form.city}
                        onChangeText={set("city")}
                        error={errors.city}
                        autoCapitalize="words"
                    />
                    <Input
                        icon={MapPin}
                        placeholder="Adresse de livraison"
                        value={form.street}
                        onChangeText={set("street")}
                        error={errors.street}
                    />
                    <Input
                        icon={Info}
                        placeholder="Code postal"
                        keyboardType="phone-pad"
                        value={form.postal}
                        onChangeText={set("postal")}
                    />
                    <Checkbox
                        checked={form.isDefault}
                        onChange={set("isDefault")}>
                        Adresse par défaut
                    </Checkbox>
                </ScrollView>

                <View style={[MAINS.bottomBar, { paddingBottom: insets.bottom + 12 }]}>
                    <Button
                        title={editing ? "Mettre à jour" : "Enregistrer l'adresse"}
                        style={MAINS.field}
                        loading={loading}
                        onPress={submit}
                    />
                </View>
            </KeyboardAvoidingView>
        </View>
    );
}