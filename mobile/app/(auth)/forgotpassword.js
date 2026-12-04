import { useState } from "react";
import { Image, Pressable, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { ArrowLeft, ArrowRight, LockKeyhole, Mail } from "lucide-react-native";
import { MAINS } from "@/constant/main";
import { COLORS } from "@/constant/theme";
import { MESSAGES } from "@/constant/messages";
import AuthScreen from "@/components/auth/authScreen";
import Input from "@/components/ui/input";
import Button from "@/components/ui/button";
import { useAuth } from "@/context/authContext";
import { useToast } from "@/context/feedbackContext";
import { useHandleBack } from "@/hooks/useHandleBack";
import { isEmail } from "@/utils/validators";
import LOGO from "@/assets/images/logo.png";
import EmptyState from "@/components/ui/emptyState";

export default function ForgotPassword() {
    const insets = useSafeAreaInsets();
    const handleBack = useHandleBack();
    const toast = useToast();
    const { register } = useAuth();

    const [form, setForm] = useState({ email: "" });
    const [errors, setErrors] = useState({});
    const [loading, setLoading] = useState(false);

    const set = (key) => (value) => setForm((f) => ({ ...f, [key]: value }));

    const submit = async () => {
        const e = {};

        if (!isEmail(form.email)) e.email = "Adresse e-mail invalide";
        setErrors(e);
        if (Object.keys(e).length) return;

        setLoading(true);
        try {
            await register({
                ...form,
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
                <View style={MAINS.topBox}>
                    <EmptyState
                        icon={LockKeyhole}
                        title="Mot de passe oublié ?"
                        text="Entrez votre adresse email ci-dessous pour recevoir un lien de réinitialisation sécurisé."
                        styleEmpty={{ backgroundColor: COLORS.background }}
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
                    <Button
                        title="Envoyer"
                        icon={ArrowRight}
                        loading={loading}
                        onPress={submit}
                    />
                </View>
            </View>
        </AuthScreen>
    );
}