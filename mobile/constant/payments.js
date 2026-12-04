import { Banknote, CreditCard, Landmark, Wallet } from "lucide-react-native";

export const PAYMENT_METHODS = {
    cod: { label: "Paiement à la livraison", short: "À la livraison", online: false, icon: Banknote },
    card: { label: "Carte bancaire", short: "Carte bancaire", online: true, icon: CreditCard },
    bank: { label: "Virement bancaire", short: "Virement", online: true, icon: Landmark },
    paypal: { label: "PayPal", short: "Payé en ligne avant l'expédition.", icon: Wallet },
};

export function paymentNote(key, international) {
    const m = PAYMENT_METHODS[key];
    if (!m) return "";
    if (!m.online) return "Vous payez à la réception";
    return international ? "Paiement avant l'expédition de votre colis" : "Payé en ligne à la commande";
}