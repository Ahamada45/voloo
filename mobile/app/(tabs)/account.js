import { ScrollView, Text, View } from "react-native";
import { useRouter } from "expo-router";
import {
    Bell, FileText,
    Languages, Heart,
    LifeBuoy, DoorOpen,
    MapPin, Package,
    ShieldCheck,
    UserRound, Store,
    Truck, Mail
} from "lucide-react-native";
import { MAINS } from "@/constant/main";
import { MESSAGES } from "@/constant/messages";
import Header from "@/components/navs/header";
import Button from "@/components/ui/button";
import Avatar from "@/components/ui/avatar";
import MenuGroup from "@/components/account/menuGroup";
import MenuItem from "@/components/account/menuItem";
import { useAuth } from "@/context/authContext";
import { useConfirm, useToast } from "@/context/feedbackContext";
import { useMyShop } from "@/hooks/useMyShop";
import { SHOP_LABELS } from "@/constant/shopLabel";
import { ROLES } from "@/constant/roles";
import { useCourierInvites } from "@/hooks/useCourierInvites";

export default function Account() {
    const router = useRouter();
    const toast = useToast();
    const confirm = useConfirm();
    const { user, logout } = useAuth();
    const { shop } = useMyShop();
    const canSell = [ROLES.USER, ROLES.VENDOR].includes(user?.role);
    const invites = useCourierInvites();
    const canBeCourier = [ROLES.USER, ROLES.DELIVERY].includes(user?.role);

    const soon = () => toast.info(MESSAGES.auth.soon);

    const handleLogout = async () => {
        const ok = await confirm({
            title: MESSAGES.auth.logoutConfirm.title,
            message: MESSAGES.auth.logoutConfirm.message,
            confirmLabel: MESSAGES.auth.logoutConfirm.confirm,
            destructive: true,
        });
        if (!ok) return;
        logout();
        toast.success(MESSAGES.auth.logoutSuccess);
    };

    return (
        <View style={MAINS.container}>
            <Header title="Profil" />

            <ScrollView
                contentContainerStyle={MAINS.accountPage}
                showsVerticalScrollIndicator={false}>
                {user ? (
                    <View style={MAINS.profileCard}>
                        <Avatar name={user.name} uri={user.avatar}/>
                        <View style={MAINS.field}>
                            <Text style={MAINS.h1} numberOfLines={1}>{user.name}</Text>
                            <Text style={MAINS.span} numberOfLines={1}>{user.email}</Text>
                            <Text style={MAINS.span} numberOfLines={1}>{user.phone}</Text>
                        </View>
                    </View>
                ) : (
                    <View style={MAINS.welcomeCard}>
                        <Text style={MAINS.h1}>Bienvenue sur Voloo</Text>
                        <Text style={MAINS.span}>
                            Connectez-vous pour suivre vos commandes et retrouver vos favoris.
                        </Text>
                        <Button title="Se connecter" onPress={() => router.push("/login")} />
                        <Button title="Créer un compte" variant="outline" onPress={() => router.push("/register")} />
                    </View>
                )}

                {user && (
                    <MenuGroup title="Mon compte">
                        <MenuItem icon={UserRound} label="Mes informations" onPress={() => router.push("/profil")} />
                        <MenuItem icon={Package} label="Mes commandes" onPress={() => router.push("/orders")} />
                        <MenuItem icon={MapPin} label="Adresses de livraison" onPress={() => router.push("/addresses")} />
                        {canSell && (
                            <MenuItem
                                icon={Store}
                                label={shop?.status === "active" ? "Ma boutique" : "Devenir vendeur"}
                                value={SHOP_LABELS[shop?.status]}
                                onPress={() => router.push("/become-seller")}
                            />
                        )}
                        <MenuItem icon={Heart} label="Mes favoris" onPress={() => router.navigate("/heart")} />
                        {user?.role === ROLES.DELIVERY && (
                            <MenuItem icon={Truck} label="Mes livraisons" onPress={() => router.push("/courier-orders")} />
                        )}
                        {canBeCourier && invites.count > 0 && (
                            <MenuItem
                                icon={Mail}
                                label="Invitations de boutiques"
                                badge={String(invites.count)}
                                onPress={() => router.push("/courier-invites")}
                            />
                        )}

                    </MenuGroup>
                )}

                <MenuGroup title="Préférences">
                    <MenuItem icon={Languages} label="Langue" value="Français" onPress={soon} />
                    <MenuItem icon={Bell} label="Notifications" onPress={soon} />
                </MenuGroup>

                <MenuGroup title="Aide et informations">
                    <MenuItem icon={LifeBuoy} label="Centre d'aide" onPress={soon} />
                    <MenuItem icon={FileText} label="Conditions générales" onPress={soon} />
                    <MenuItem icon={ShieldCheck} label="Politique de confidentialité" onPress={soon} />
                </MenuGroup>

                {user && (
                    <MenuGroup>
                        <Button
                            title="Déconnexion"
                            icon={DoorOpen}
                            variant="outline"
                            onPress={handleLogout}
                        />
                    </MenuGroup>
                )}
            </ScrollView>
        </View>
    );
}