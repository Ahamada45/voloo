import { useState } from "react";
import { Pressable, ScrollView, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Plus, Trash2 } from "lucide-react-native";
import { MAINS } from "@/constant/main";
import { COLORS } from "@/constant/theme";
import { getCurrency } from "@/constant/currencies";
import Button from "@/components/ui/button";
import Checkbox from "@/components/ui/checkbox";
import Input from "@/components/ui/input";
import CountryMultiPicker from "@/components/ui/countryMultiPicker";
import ShopGate from "@/components/seller/shopGate";
import { useToast } from "@/context/feedbackContext";
import { useCountries } from "@/hooks/useCountries";
import { useHandleBack } from "@/hooks/useHandleBack";
import { updateMyShop } from "@/services/shop";

let counter = 0;
const emptyZone = () => ({ id: `z${++counter}`, countries: [], fee: "", freeAbove: "", min: "", max: "" });
const fromZone = (z) => ({
    id: `z${++counter}`,
    countries: z.countries,
    fee: String(z.fee ?? 0),
    freeAbove: z.freeAbove != null ? String(z.freeAbove) : "",
    min: String(z.days?.[0] ?? ""),
    max: String(z.days?.[1] ?? ""),
});

const num = (v) => (v.trim() === "" ? NaN : Number(v.replace(",", ".")));

function checkZone(z, decimals, currency) {
    const fee = num(z.fee);
    const free = z.freeAbove.trim() === "" ? null : num(z.freeAbove);
    const min = num(z.min);
    const max = num(z.max);

    if (!Number.isFinite(fee) || fee < 0) return "Indiquez les frais de livraison (0 si gratuit).";
    if (free !== null && !(free >= 0)) return "Le seuil de livraison gratuite est invalide.";
    if (decimals === 0 && (!Number.isInteger(fee) || (free !== null && !Number.isInteger(free)))) {
        return `En ${currency}, les montants doivent être des nombres entiers.`;
    }
    if (![min, max].every((d) => Number.isInteger(d) && d >= 0 && d <= 90) || min > max) {
        return "Indiquez un délai valide en jours (minimum et maximum, entre 0 et 90).";
    }
    return "";
}

const toPayload = (z, countries) => ({
    countries,
    fee: num(z.fee),
    freeAbove: z.freeAbove.trim() === "" ? null : num(z.freeAbove),
    days: [num(z.min), num(z.max)],
});

function ZoneCard({ title, zone, currency, countries, takenCodes, locked, onChange, onRemove, error }) {
    const [picking, setPicking] = useState(false);
    const set = (key) => (value) => onChange({ ...zone, [key]: value });
    const names = zone.countries.map((c) => countries.find((x) => x.code === c)?.name ?? c);

    return (
        <View style={[MAINS.addrCard, MAINS.gap]}>
            <View style={MAINS.row}>
                <Text style={MAINS.h4}>{title}</Text>
                {!!onRemove && (
                    <Pressable hitSlop={8} onPress={onRemove}>
                        <Trash2 size={18} color={COLORS.badge} />
                    </Pressable>
                )}
            </View>

            {!locked && (
                <>
                    <Text style={MAINS.h4}>{names.length ? names.join(", ") : "Aucun pays choisi"}</Text>
                    <Button
                        title="Choisir les pays"
                        variant="outline"
                        onPress={() => setPicking(true)}
                    />
                    {picking && (
                        <CountryMultiPicker
                            countries={countries}
                            selected={zone.countries}
                            disabled={takenCodes}
                            onClose={() => setPicking(false)}
                            onConfirm={(codes) => {
                                set("countries")(codes);
                                setPicking(false);
                            }}
                        />
                    )}
                </>
            )}

            <Text style={MAINS.h4}>Frais de livraison ({currency})</Text>
            <Input
                placeholder="0"
                keyboardType="numeric"
                value={zone.fee}
                onChangeText={set("fee")}
            />

            <Text style={MAINS.h4}>Livraison gratuite dès ({currency}) - facultatif</Text>
            <Input
                placeholder="Aucun seuil"
                keyboardType="numeric"
                value={zone.freeAbove}
                onChangeText={set("freeAbove")}
            />

            <Text style={MAINS.h4}>Délai de livraison (jours)</Text>
            <View style={MAINS.addrHead}>
                <View style={MAINS.field}>
                    <Input
                        placeholder="Minimum"
                        keyboardType="number-pad"
                        value={zone.min}
                        onChangeText={set("min")}
                    />
                </View>
                <View style={MAINS.field}>
                    <Input
                        placeholder="Maximum"
                        keyboardType="number-pad"
                        value={zone.max}
                        onChangeText={set("max")}
                    />
                </View>
            </View>

            {!!error && <Text style={[MAINS.span, { color: COLORS.badge }]}>{error}</Text>}
        </View>
    );
}

function DeliveryForm({ shop, onSaved }) {
    const insets = useSafeAreaInsets();
    const toast = useToast();
    const handleBack = useHandleBack();
    const { countries } = useCountries();
    const currency = shop.currency;
    const decimals = getCurrency(currency).decimals;

    const homeZone = shop.zones.find((z) => z.countries.includes(shop.country));
    const [homeOn, setHomeOn] = useState(shop.zones.length === 0 || !!homeZone);
    const [home, setHome] = useState(() => (homeZone ? fromZone(homeZone) : emptyZone()));
    const [intl, setIntl] = useState(() => shop.zones.filter((z) => !z.countries.includes(shop.country)).map(fromZone));
    const [errors, setErrors] = useState({});
    const [loading, setLoading] = useState(false);

    const takenBy = (id) => [shop.country, ...intl.filter((z) => z.id !== id).flatMap((z) => z.countries)];

    const submit = async () => {
        const e = {};
        const zones = [];

        if (homeOn) {
            const msg = checkZone(home, decimals, currency);
            if (msg) e.home = msg;
            else zones.push(toPayload(home, [shop.country]));
        }
        intl.forEach((z) => {
            const msg = z.countries.length === 0 ? "Choisissez au moins un pays." : checkZone(z, decimals, currency);
            if (msg) e[z.id] = msg;
            else zones.push(toPayload(z, z.countries));
        });
        if (Object.keys(e).length === 0 && zones.length === 0) e.global = "Activez au moins une zone de livraison.";

        setErrors(e);
        if (Object.keys(e).length) return;

        setLoading(true);
        try {
            onSaved(await updateMyShop({ zones }));
            toast.success("Livraison enregistrée");
            handleBack();
        } catch (err) {
            toast.error(err.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <View style={MAINS.field}>
            <ScrollView
                contentContainerStyle={[MAINS.cartList, MAINS.gap]}
                keyboardShouldPersistTaps="handled"
                showsVerticalScrollIndicator={false}
            >
                <Text style={MAINS.span}>
                    Indiquez où vous livrez. Les montants sont dans la devise de votre boutique ({currency}).
                </Text>

                <Checkbox checked={homeOn} onChange={setHomeOn}>
                    <Text style={MAINS.h4}> Je livre dans mon pays</Text>
                </Checkbox>
                {homeOn && (
                    <ZoneCard
                        title="Livraison nationale"
                        zone={home}
                        locked
                        currency={currency}
                        countries={countries}
                        takenCodes={[]}
                        onChange={setHome}
                        error={errors.home}
                    />
                )}

                <Text style={MAINS.h4}>Livraison internationale</Text>
                {intl.map((z, i) => (
                    <ZoneCard
                        key={z.id}
                        title={`Zone ${i + 1}`}
                        zone={z}
                        currency={currency}
                        countries={countries}
                        takenCodes={takenBy(z.id)}
                        onChange={(next) => setIntl((list) => list.map((x) => (x.id === z.id ? next : x)))}
                        onRemove={() => setIntl((list) => list.filter((x) => x.id !== z.id))}
                        error={errors[z.id]}
                    />
                ))}
                <Button title="Ajouter une zone" variant="outline" icon={Plus} onPress={() => setIntl((l) => [...l, emptyZone()])} />

                {!!errors.global && <Text style={[MAINS.span, { color: COLORS.badge }]}>{errors.global}</Text>}
            </ScrollView>

            <View style={[MAINS.bottomBar, { paddingBottom: insets.bottom + 12 }]}>
                <Button title="Enregistrer" style={MAINS.field} loading={loading} onPress={submit} />
            </View>
        </View>
    );
}

export default function SellerDelivery() {
    return (
        <ShopGate title="Livraison">
            {(shop, setShop) => <DeliveryForm shop={shop} onSaved={setShop} />}
        </ShopGate>
    );
}