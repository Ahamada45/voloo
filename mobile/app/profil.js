import { View, Text, ScrollView } from "react-native";
import Header from "@/components/navs/header";
import { MAINS } from "@/constant/main";
import { useAuth } from "@/context/authContext";
import Avatar from "@/components/ui/avatar";
import { Crown, Mail, Phone, UserRound } from "lucide-react-native";
import { COLORS } from "@/constant/theme";
import Button from "@/components/ui/button";

export default function Profil() {
    const { user } = useAuth();

    return (
        <View style={MAINS.container}>
            <Header showBack title="Mes informations" />

            <ScrollView
                contentContainerStyle={MAINS.accountPage}
                showsVerticalScrollIndicator={false}
            >
                <View style={MAINS.profileCard}>
                    <Avatar name={user.name} uri={user.avatar} />
                    <View style={MAINS.field}>
                        <Text style={MAINS.h1} numberOfLines={1}>{user.name}</Text>
                        <Text style={MAINS.span} numberOfLines={1}>{user.email}</Text>
                        <View style={[MAINS.cartMetaRow, { backgroundColor: COLORS.yello }]}>
                            <Crown size={18} color={COLORS.warning} />
                            <Text style={[MAINS.label, { color: COLORS.green }]}>Vendeur actif</Text>
                        </View>
                    </View>
                </View>

                <View style={MAINS.addrCard}>
                    <View style={MAINS.coAddrBox}>
                        <View>
                            <View style={MAINS.addrHead}>
                                <UserRound size={20} color={COLORS.dark} />
                                <Text style={MAINS.small}>{user?.name}</Text>
                            </View>
                        </View>
                        <View>
                            <View style={MAINS.addrHead}>
                                <Phone size={20} color={COLORS.dark} />
                                <Text style={MAINS.small}>{user?.phone}</Text>
                            </View>
                        </View>
                        <View>
                            <View style={MAINS.addrHead}>
                                <Mail size={20} color={COLORS.dark} />
                                <Text style={MAINS.small}>{user?.email}</Text>
                            </View>
                        </View>
                    </View>
                </View>
                <View style={MAINS.gap}>
                    <Button
                        title="Changer mot de passe"
                        variant="outline"
                    // onPress={}
                    />
                    <Button
                        title="Supprimer compte"
                        variant="danger"
                    // onPress={}
                    />
                </View>
            </ScrollView>
        </View>
    )
}