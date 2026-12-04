import { useState } from "react";
import { FlatList, Text, View } from "react-native";
import { useRouter } from "expo-router";
import { MailOpen, Store, WifiOff } from "lucide-react-native";
import { MAINS } from "@/constant/main";
import { COLORS } from "@/constant/theme";
import Header from "@/components/navs/header";
import Button from "@/components/ui/button";
import EmptyState from "@/components/ui/emptyState";
import Loader from "@/components/ui/loader";
import { useAuth } from "@/context/authContext";
import { useToast } from "@/context/feedbackContext";
import { useCourierInvites } from "@/hooks/useCourierInvites";
import { useRefreshControl } from "@/hooks/useRefreshControl";
import { getErrorMessage } from "@/services/api";
import { acceptInvite, declineInvite } from "@/services/courier";
import { formatDateTimeFull } from "@/utils/date";

export default function CourierInvites() {
    const router = useRouter();
    const toast = useToast();
    const { refresh } = useAuth();
    const { invites, loading, error, reload } = useCourierInvites();
    const refreshControl = useRefreshControl(reload);
    const [busy, setBusy] = useState(null);

    const respond = async (invite, accept) => {
        setBusy({ id: invite.id, accept });
        try {
            const res = accept ? await acceptInvite(invite.id) : await declineInvite(invite.id);
            toast.success(res.message);
            if (accept) {
                try {
                    await refresh();
                } catch { }
                router.replace("/courier-orders");
                return;
            }

            reload();
        } catch (err) {
            toast.error(err.message);
        } finally {
            setBusy(null);
        }
    };

    return (
        <View style={MAINS.container}>
            <Header showBack title="Invitations de boutiques" />

            <FlatList
                data={invites}
                keyExtractor={(i) => i.id}
                contentContainerStyle={[MAINS.cartList, invites.length === 0 && { flexGrow: 1 }]}
                showsVerticalScrollIndicator={false}
                refreshControl={refreshControl}
                renderItem={({ item }) => (
                    <View style={[MAINS.addrCard, MAINS.gap]}>
                        <View style={MAINS.qtyBox}>
                            <Store size={18} color={COLORS.orange} />
                            <Text style={MAINS.h4}>{item.shop.name}</Text>
                        </View>
                        <Text style={MAINS.span}>
                            Cette boutique vous invite à devenir l'un de ses livreurs. Vous recevrez les colis qu'elle vous confie.
                        </Text>
                        <Text style={MAINS.h4}>Reçue le {formatDateTimeFull(item.createdAt)}</Text>
                        <View style={MAINS.btnRow}>
                            <Button
                                title="Refuser"
                                variant="outline"
                                style={MAINS.field}
                                loading={busy?.id === item.id && !busy.accept}
                                disabled={!!busy}
                                onPress={() => respond(item, false)}
                            />
                            <Button
                                title="Accepter"
                                style={MAINS.field}
                                loading={busy?.id === item.id && busy.accept}
                                disabled={!!busy}
                                onPress={() => respond(item, true)}
                            />
                        </View>
                    </View>
                )}
                ListEmptyComponent={
                    loading ? (
                        <Loader size="small" />
                    ) : error ? (
                        <EmptyState
                            icon={WifiOff}
                            title="Une erreur est survenue"
                            text={getErrorMessage(error)}
                            actionLabel="Réessayer"
                            onAction={reload}
                        />
                    ) : (
                        <EmptyState
                            icon={MailOpen}
                            title="Aucune invitation"
                            text="Quand une boutique vous invite comme livreur, l'invitation apparaît ici."
                        />
                    )
                }
            />
        </View>
    );
}