import { useState } from "react";
import { Image, Pressable, Text, View } from "react-native";
import { useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { ArrowLeft, ArrowRight, Lock, Mail, UserRound } from "lucide-react-native";
import { MAINS } from "@/constant/main";
import { COLORS } from "@/constant/theme";
import { MESSAGES } from "@/constant/messages";
import AuthScreen from "@/components/auth/authScreen";
import Input from "@/components/ui/input";
import Button from "@/components/ui/button";
import Checkbox from "@/components/ui/checkbox";
import { useAuth } from "@/context/authContext";
import { useToast } from "@/context/feedbackContext";
import { useHandleBack } from "@/hooks/useHandleBack";
import PhoneInput from "@/components/ui/phoneInput";
import { DEFAULT_COUNTRY } from "@/constant/countries";
import { isEmail, isLocalPhone } from "@/utils/validators";
import LOGO from "@/assets/images/logo.png";

export default function Register() {
    const router = useRouter();
    const insets = useSafeAreaInsets();
    const handleBack = useHandleBack();
    const toast = useToast();
    const { register } = useAuth();
    const [country] = useState(DEFAULT_COUNTRY);

    const [form, setForm] = useState({
        name: "",
        email: "",
        phone: "",
        password: "",
        confirm: ""
    });
    const [accepted, setAccepted] = useState(false);
    const [errors, setErrors] = useState({});
    const [loading, setLoading] = useState(false);

    const set = (key) => (value) => setForm((f) => ({ ...f, [key]: value }));

    const submit = async () => {
        const e = {};
        if (form.name.trim().length < 2) e.name = "Entrez votre nom complet";
        if (!isEmail(form.email)) e.email = "Adresse e-mail invalide";
        if (!isLocalPhone(form.phone)) e.phone = "Numéro de téléphone invalide";
        if (form.password.length < 8) e.password = "8 caractères minimum";
        if (form.confirm !== form.password) e.confirm = "Les mots de passe ne correspondent pas";
        if (!accepted) e.terms = "Vous devez accepter les conditions";
        setErrors(e);
        if (Object.keys(e).length) return;

        setLoading(true);
        try {
            await register({
                ...form,
                phone: country.dial + form.phone.replace(/[\s.-]/g, "").replace(/^0/, ""),
                accepted,
            });
            toast.success(MESSAGES.auth.registerSuccess);
            handleBack();
        } catch (err) {
            toast.error(err.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <AuthScreen>
            <View style={[MAINS.cartList, { paddingTop: insets.top + 12 }]}>
                <Pressable style={MAINS.authBack} hitSlop={10} onPress={handleBack}>
                    <ArrowLeft size={24} color={COLORS.dark} />
                </Pressable>
                <Image source={LOGO} style={[MAINS.authLogo, { alignSelf: "center" }]} />
                <Text style={MAINS.authTitre}>s'inscrire</Text>
                <Input
                    icon={UserRound}
                    placeholder="Nom & Prénom"
                    value={form.name}
                    onChangeText={set("name")}
                    error={errors.name}
                    autoCapitalize="words"
                />
                <Input
                    icon={Mail}
                    placeholder="Adresse e-mail"
                    value={form.email}
                    onChangeText={set("email")}
                    error={errors.email}
                    keyboardType="email-address"
                    autoCapitalize="none"
                    autoCorrect={false}
                />
                <PhoneInput
                    country={country}
                    value={form.phone}
                    onChangeText={set("phone")}
                    error={errors.phone}
                    onPressCountry={() => toast.info(MESSAGES.auth.soon)}
                />
                <Input icon={Lock} secure placeholder="Mot de passe" value={form.password} onChangeText={set("password")}
                    error={errors.password} autoCapitalize="none" />
                <Input icon={Lock} secure placeholder="Confirmer le mot de passe" value={form.confirm} onChangeText={set("confirm")}
                    error={errors.confirm} autoCapitalize="none" />

                <Checkbox
                    checked={accepted}
                    onChange={setAccepted}
                    error={errors.terms}
                >
                    J'accepte les{" "}
                    <Text style={[MAINS.all, { fontSize: 13, fontWeight: "320" }]}
                        onPress={() => toast.info(MESSAGES.auth.soon)}>
                        Conditions générales d'utilisation
                    </Text>
                    {" "}et la{" "}
                    <Text style={[MAINS.all, { fontSize: 13, fontWeight: "320" }]}
                        onPress={() => toast.info(MESSAGES.auth.soon)}>
                        Politique de confidentialité
                    </Text>.
                </Checkbox>
                <Button
                    title="S'inscrire"
                    icon={ArrowRight}
                    loading={loading}
                    onPress={submit}
                />
                <View style={MAINS.dots}>
                    <Text style={MAINS.emptyText}>Vous avez déjà un compte ?</Text>
                    <Pressable onPress={() => router.replace("/login")}>
                        <Text style={MAINS.all}>Connexion</Text>
                    </Pressable>
                </View>
            </View>
        </AuthScreen>
    );
}