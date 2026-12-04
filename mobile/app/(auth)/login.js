import { useState } from "react";
import { Image, Pressable, Text, View } from "react-native";
import { useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { ArrowRight, Lock, Mail } from "lucide-react-native";
import { MAINS } from "@/constant/main";
import { COLORS } from "@/constant/theme";
import { MESSAGES } from "@/constant/messages";
import AuthScreen from "@/components/auth/authScreen";
import Input from "@/components/ui/input";
import Button from "@/components/ui/button";
import { useAuth } from "@/context/authContext";
import { useToast } from "@/context/feedbackContext";
import { useHandleBack } from "@/hooks/useHandleBack";
import { isEmail, isPhone } from "@/utils/validators";
import LOGO from "@/assets/images/logo.png";
import LOGin from "@/assets/images/login.png";
import ButtonClose from "@/components/ui/close";

export default function Login() {
    const router = useRouter();
    const insets = useSafeAreaInsets();
    const handleBack = useHandleBack();
    const toast = useToast();
    const { login } = useAuth();

    const [identifier, setIdentifier] = useState("");
    const [password, setPassword] = useState("");
    const [errors, setErrors] = useState({});
    const [loading, setLoading] = useState(false);

    const submit = async () => {
        const e = {};
        if (!identifier.trim()) e.identifier = "Entrez votre e-mail ou votre numéro";
        else if (!isEmail(identifier) && !isPhone(identifier)) e.identifier = "E-mail ou numéro invalide";
        if (!password) e.password = "Entrez votre mot de passe";
        setErrors(e);
        if (Object.keys(e).length) return;

        setLoading(true);
        try {
            await login(identifier, password);
            toast.success(MESSAGES.auth.loginSuccess);
            handleBack();
        } catch (err) {
            toast.error(err.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <AuthScreen>
            <View style={[MAINS.authHero, { paddingTop: insets.top + 12 }]}>
                <Image
                    source={LOGin}
                    style={MAINS.authHeroImage}
                    resizeMode="cover"
                />
                <ButtonClose
                    style={{ top: insets.top + 10, right: 16 }}
                    onPress={handleBack}
                />
                <View style={MAINS.authHeroText}>
                    <Image source={LOGO} style={MAINS.authLogo} />
                    <Text style={[
                        MAINS.titles,
                        { color: COLORS.dark, marginTop: 14, lineHeight: 28 }]}
                    >
                        Vos envies,{"\n"}à portée de main
                    </Text>
                </View>
            </View>

            <View style={MAINS.authCard}>
                <Text style={MAINS.authTitre}>connexion</Text>
                <Input
                    icon={Mail}
                    placeholder="E-mail ou Téléphone"
                    value={identifier}
                    onChangeText={setIdentifier}
                    error={errors.identifier}
                    keyboardType="email-address"
                    autoCapitalize="none"
                    autoCorrect={false}
                />
                <Input
                    icon={Lock}
                    secure
                    placeholder="Mot de passe"
                    value={password}
                    onChangeText={setPassword}
                    error={errors.password}
                    autoCapitalize="none"
                />
                <Pressable style={MAINS.authLinkRow} onPress={() => router.push("/forgotpassword")}>
                    <Text style={MAINS.all}>Mot de passe oublié ?</Text>
                </Pressable>
                <Button
                    title="Connexion"
                    icon={ArrowRight}
                    loading={loading}
                    onPress={submit}
                />
                <View style={MAINS.dots}>
                    <Text style={MAINS.emptyText}>Vous n'avez pas de compte ?</Text>
                    <Pressable onPress={() => router.replace("/register")}>
                        <Text style={MAINS.all}>S'inscrire</Text>
                    </Pressable>
                </View>
            </View>
        </AuthScreen>
    );
}