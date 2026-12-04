import { Check, Clock, Package, RotateCcw, Truck, X } from "lucide-react-native";
import { COLORS } from "./theme";

// étapes du parcours normal
export const STEPS = ["confirmed", "preparing", "shipped", "delivered"];

export const TONES = {
    main: { bg: "#FFE9E0", fg: COLORS.orange },
    warn: { bg: "#FEF3C7", fg: "#B45309" },
    ok: { bg: "#DCFCE7", fg: "#16A34A" },
    danger: { bg: "#FEE2E2", fg: "#DC2626" },
    neutral: { bg: "#F1F2F6", fg: "#6B7280" },
};

export const ORDER_STATUS = {
    awaiting_payment: { label: "En attente de paiement", parcel: "en attente de paiement", banner: "Paiement en attente", text: "Réglez votre commande pour que le vendeur puisse la préparer.", tone: "warn", icon: Clock },
    confirmed: { label: "Confirmée", parcel: "confirmé", banner: "Commande confirmée", text: "Votre commande est confirmée.", tone: "main", icon: Check },
    preparing: { label: "En préparation", parcel: "en préparation", banner: "Commande en cours", text: "Votre commande est en cours de préparation.", tone: "main", icon: Package },
    shipped: { label: "En livraison", parcel: "en livraison", banner: "Commande en livraison", text: "Votre colis est en route.", tone: "main", icon: Truck },
    delivered: { label: "Livrée", parcel: "livré", banner: "Commande livrée", text: "Votre commande a été livrée.", tone: "ok", icon: Check },
    cancelled: { label: "Annulée", parcel: "annulé", banner: "Commande annulée", text: "Cette commande a été annulée.", tone: "danger", icon: X },
    returned: { label: "Retournée", parcel: "retourné", banner: "Commande retournée", text: "Cette commande a été retournée.", tone: "neutral", icon: RotateCcw },
};

// TEXTE DE SUCCÈS 
export function statusMessage(sub) {
    if (sub.status === "awaiting_payment") return "En attente de votre paiement avant l'expédition.";
    if (sub.status === "confirmed")
        return sub.paid
            ? "Paiement reçu : votre commande est en préparation."
            : "Paiement à la livraison : votre commande est en préparation.";
    return ORDER_STATUS[sub.status]?.text ?? "";
}

// COLIS ENCORE EN COURS : ON PEUT LES SUIVRE
export const LIVE = ["confirmed", "preparing", "shipped"];

export const TRACK_TITLE = {
    confirmed: "Commande confirmée",
    preparing: "Votre commande est en préparation",
    shipped: "Votre colis est en route",
    delivered: "Colis livré",
};