import { Package } from "lucide-react-native";
import { LIVE, ORDER_STATUS } from "@/constant/orderStatus";
import { sumByCurrency } from "@/utils/money";

export const subKey = (s) => s.shop.id ?? "none";

export const CANCELLABLE = ["awaiting_payment", "confirmed", "preparing"];
export const ADVANCEABLE = ["awaiting_payment", "confirmed", "preparing", "shipped"];
const DONE = ["cancelled", "returned"];
export const canTrack = (s) => LIVE.includes(s.status);

export const isDone = (s) => DONE.includes(s.status);
export const itemCount = (items) => items.reduce((n, i) => n + i.quantity, 0);

// FILTRE DE LA LISTE 
export function orderBucket(order) {
    const live = order.subOrders.filter((s) => !isDone(s));
    if (live.length === 0) return "cancelled";
    if (live.every((s) => s.status === "delivered")) return "delivered";
    return "active";
}

// STATUT GLOBAL 
export function overallStatus(order) {
    const subs = order.subOrders;
    const kinds = [...new Set(subs.map((s) => s.status))];
    if (kinds.length === 1) {
        const c = ORDER_STATUS[kinds[0]];
        return { key: kinds[0], tone: c.tone, icon: c.icon, title: c.banner, text: c.text, pill: c.label };
    }
    const counts = kinds.map((k) => `${subs.filter((s) => s.status === k).length} ${ORDER_STATUS[k].parcel}`);
    return { key: "mixed", tone: "main", icon: Package, title: `${subs.length} colis`, text: counts.join(" · "), pill: `${subs.length} colis` };
}

// TOTAUX : LES COLIS ANNULES OU RETOURNES NE COMPTENT PAS
export function orderTotals(order) {
    const live = order.subOrders.filter((s) => !isDone(s));
    const base = live.length ? live : order.subOrders;
    const by = (list, pick, skipZero = false) => {
        const sums = sumByCurrency(list, (s) => s.currency ?? order.currency, pick);
        return skipZero ? sums.filter((a) => a.amount > 0) : sums;
    };
    return {
        subtotal: by(base, (s) => s.subtotal),
        shipping: by(base, (s) => s.shipping, true),
        total: by(base, (s) => s.total),
        paid: by(live, (s) => (s.paid ? s.total : 0), true),
        dueOnline: by(live, (s) => (s.status === "awaiting_payment" ? s.total : 0), true),
        dueCod: by(live, (s) => (!s.paid && s.payment === "cod" ? s.total : 0), true),
    };
}