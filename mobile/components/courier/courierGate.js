import { View } from "react-native";
import { useRouter } from "expo-router";
import { Bike } from "lucide-react-native";
import { MAINS } from "@/constant/main";
import Header from "@/components/navs/header";
import EmptyState from "@/components/ui/emptyState";
import { useAuth } from "@/context/authContext";

export default function CourierGate({ title, children }) {
    const router = useRouter();
    const { user } = useAuth();

    return (
        <View style={MAINS.container}>
            <Header showBack title={title} />
            {user?.role === "delivery" ? (
                children
            ) : (
                <EmptyState
                    icon={Bike}
                    title="Espace réservé aux livreurs"
                    text="Acceptez l'invitation d'une boutique pour devenir livreur."
                    actionLabel="Voir mes invitations"
                    onAction={() => router.push("/courier-invites")}
                />
            )}
        </View>
    );
}