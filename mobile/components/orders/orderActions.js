import { View } from "react-native";
import Button from "@/components/ui/button";
import { MAINS } from "@/constant/main";

export function getActions(order, sub, multi, h) {
    const cancelLabel = multi ? "Annuler ce colis" : "Annuler la commandes";
    switch (sub.status) {
        case "awaiting_payment":
            return [
                { title: cancelLabel, variant: "outline", onPress: () => h.cancel(order, sub) },
                { title: "Payer maintenant", variant: "primary", onPress: () => h.pay(order) },
            ];
        case "confirmed":
        case "preparing":
            return [{ title: cancelLabel, variant: "outline", onPress: () => h.cancel(order, sub) }];
        case "shipped":
            return [{ title: "Suivre mon colis", variant: "primary", onPress: () => h.soon() }];
        case "delivered": {
            const canReturn = sub.returnUntil && new Date(sub.returnUntil) > new Date();
            return [
                ...(canReturn ? [{ title: "Retourner un article", variant: "outline", onPress: h.soon }] : []),
                { title: "Donner mon avis", variant: "primary", onPress: h.soon },
            ];
        }
        case "cancelled":
            return [{ title: "Commander à nouveau", variant: "primary", onPress: () => h.reorder(sub) }];
        default:
            return [];
    }
}

export default function ActionRow({ actions }) {
    if (!actions.length) return null;
    return (
        <View style={MAINS.btnRow}>
            {actions.map((a, i) => (
                <Button
                    key={i}
                    title={a.title}
                    variant={a.variant}
                    onPress={a.onPress}
                    style={MAINS.field}
                    styleText={{ fontSize: 13 }}
                />
            ))}
        </View>
    );
}