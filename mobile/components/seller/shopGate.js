import { View } from "react-native";
import { Clock, Store, WifiOff } from "lucide-react-native";
import { MAINS } from "@/constant/main";
import Header from "@/components/navs/header";
import EmptyState from "@/components/ui/emptyState";
import Loader from "@/components/ui/loader";
import { useMyShop } from "@/hooks/useMyShop";
import { getErrorMessage } from "@/services/api";

export default function ShopGate({ title, children }) {
    const { shop, setShop, error, reload } = useMyShop();

    let body;
    if (shop === undefined) {
        body = error ? (
            <EmptyState
                icon={WifiOff}
                title={error.status === 0 ? "Connexion impossible" : "Une erreur est survenue"}
                text={getErrorMessage(error)}
                actionLabel="Réessayer"
                onAction={reload}
            />
        ) : (
            <Loader size="small" />
        );
    } else if (shop === null) {
        body = <EmptyState icon={Store} title="Aucune boutique" text="Envoyez d'abord une demande pour devenir vendeur." />;
    } else if (shop.status !== "active") {
        body = (
            <EmptyState
                icon={Clock}
                title="Boutique pas encore active"
                text="Cette section sera disponible dès que votre boutique sera approuvée."
            />
        );
    } else {
        body = children(shop, setShop);
    }

    return (
        <View style={MAINS.container}>
            <Header showBack title={title} />
            {body}
        </View>
    );
}