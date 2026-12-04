import { useMemo, useRef, useState } from "react";
import { Pressable, ScrollView, Text, View } from "react-native";
import { useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { EllipsisVertical, Plus, Search, } from "lucide-react-native";
import { MAINS } from "@/constant/main";
import { COLORS } from "@/constant/theme";
import { MESSAGES } from "@/constant/messages";
import { PAYMENT_METHODS, paymentNote } from "@/constant/payments";
import { getCountry } from "@/constant/countries";
import Header from "@/components/navs/header";
import Button from "@/components/ui/button";
import PaymentOption from "@/components/checkout/paymentOption";
import ProductItem from "@/components/checkout/productItem";
import PromoField from "@/components/checkout/promoField";
import { useAuth } from "@/context/authContext";
import { useCart } from "@/context/cartContext";
import { useOrders } from "@/context/orderContext";
import { useToast } from "@/context/feedbackContext";
import { useDestination } from "@/hooks/useDestination";
import { useOpenProduct } from "@/hooks/useOpenProduct";
import { useOpenSearch } from "@/hooks/useOpenSearch";
import { createOrder, newAttemptKey } from "@/services/orders";
import { groupByShop } from "@/utils/cart";
import { deliveryDate, formatDate, isInternational } from "@/utils/shipping";
import { formatAmounts } from "@/utils/format";
import { sumByCurrency } from "@/utils/money";


const keyOf = (g) => g.shop?.id ?? "none";

export default function Checkout() {
    const router = useRouter();
    const insets = useSafeAreaInsets();
    const toast = useToast();
    const openProduct = useOpenProduct();
    const openSearch = useOpenSearch();
    const { user } = useAuth();
    const { items, count, clear } = useCart();
    const { addOrder } = useOrders();
    const destination = useDestination();
    const address = destination.address;

    const [choices, setChoices] = useState({});
    const [loading, setLoading] = useState(false);
    const attemptKey = useRef(newAttemptKey());

    const rows = useMemo(
        () =>
            groupByShop(items, destination.code).map((g) => {
                const chosen = choices[keyOf(g)];
                return { ...g, payment: g.payments.includes(chosen) ? chosen : g.payments[0] ?? null };
            }),
        [items, destination.code, choices]
    );

    const multi = rows.length > 1;
    const sum = (list, pick) => sumByCurrency(list, (g) => g.currency, pick).filter((a) => a.amount > 0);
    const subtotal = sum(rows, (g) => g.subtotal);
    const shipping = sum(rows, (g) => g.shipping);
    const total = sum(rows, (g) => g.total);
    const savings = sum(rows, (g) =>
        g.items.reduce((t, i) => t + Math.max(0, (i.product.prixold ?? 0) - i.product.prix) * i.quantity, 0)
    );
    const payNow = sum(rows.filter((g) => PAYMENT_METHODS[g.payment]?.online), (g) => g.total);
    const blocked = !address || rows.length === 0 || rows.some((g) => !g.deliverable || !g.payment);

    // DATE DE LIVRAISON
    const dates = rows.filter((g) => g.deliverable).map((g) => deliveryDate(g.zone)).filter(Boolean);
    const latest = dates.length ? new Date(Math.max(...dates.map((d) => d.getTime()))) : null;

    const applyPromo = (code) => {
        if (code) toast.info(MESSAGES.order.promoSoon);
    };

    const confirmOrder = async () => {
        if (!user) {
            toast.info(MESSAGES.order.needLogin);
            router.push("/login");
            return;
        }
        if (!address) {
            toast.info(MESSAGES.order.needAddress);
            router.push("/address-form");
            return;
        }
        setLoading(true);
        try {
            const order = await createOrder({ address, groups: rows, key: attemptKey.current });
            addOrder(order);
            const needsPayment = order.subOrders.some((s) => s.status === "awaiting_payment");
            router.replace({ pathname: needsPayment ? "/payment" : "/order-success", params: { id: order.id } });
            clear();
        } catch (err) {
            toast.error(err.message);
            if (err.status === 409) router.back();
        } finally {
            setLoading(false);
        }
    };

    return (
        <View style={MAINS.container}>
            <Header
                showBack
                title="Passez votre commande"
                iconRight={[
                    { icon: Search, onPress: openSearch },
                    { icon: EllipsisVertical, onPress: () => { } },
                ]}
            />

            <ScrollView contentContainerStyle={MAINS.cartList} showsVerticalScrollIndicator={false}>
                {/* LIVRAISON */}
                <View style={MAINS.coGroup}>
                    <View style={MAINS.row}>
                        <Text style={MAINS.h4}>Livraison</Text>
                        {!!address && (
                            <Pressable hitSlop={8} onPress={() => router.push("/addresses")}>
                                <Text style={MAINS.coLink}>Modifier</Text>
                            </Pressable>
                        )}
                    </View>

                    {address ? (
                        <View style={MAINS.addrCard}>
                            <View style={MAINS.optionRow}>
                                <Text style={MAINS.h5}>Livraison à domicile</Text>
                                <Text style={MAINS.coAccent}>
                                    {shipping.length ? `(frais : ${formatAmounts(shipping)})` : "(gratuite)"}
                                </Text>
                            </View>
                            {!!latest && (
                                <Text style={MAINS.h6}>
                                    Livraison prévue le : <Text style={{ fontWeight: "700", color: COLORS.dark }}>{formatDate(latest)}</Text>
                                </Text>
                            )}
                            <View style={MAINS.coAddrBox}>
                                <Text style={MAINS.h5}>{address.name}</Text>
                                <Text style={MAINS.h5}>{address.phone}</Text>
                                <Text style={MAINS.h6}>
                                    {address.street}{address.postal ? `, ${address.postal}` : ""}
                                </Text>
                                <Text style={MAINS.h6}>
                                    {address.city}, {getCountry(address.country)?.name ?? "Maroc"}
                                </Text>
                            </View>
                        </View>
                    ) : (
                        <Button title="Ajouter une adresse de livraison" variant="outline" icon={Plus}
                            onPress={() => router.push("/address-form")} />
                    )}
                </View>

                {/* MODE DE PAIEMENT */}
                {rows.map((g) => (
                    <View key={keyOf(g)} style={MAINS.coGroup}>
                        <Text style={MAINS.h4}>
                            {multi ? `Mode de paiement · ${g.shop?.name ?? "Boutique"}` : "Mode de paiement"}
                        </Text>
                        <View style={MAINS.addrCard}>
                            {!g.deliverable ? (
                                <Text style={MAINS.cartWarn}>
                                    Cette boutique ne livre pas vers {destination.country?.name}. Modifiez le panier pour continuer.
                                </Text>
                            ) : g.payments.length === 0 ? (
                                <Text style={MAINS.cartWarn}>Aucun mode de paiement disponible pour cette boutique.</Text>
                            ) : (
                                g.payments.map((p) => (
                                    <PaymentOption
                                        key={p}
                                        method={PAYMENT_METHODS[p]}
                                        selected={g.payment === p}
                                        note={paymentNote(p, isInternational(g.shop, destination.code))}
                                        onPress={() => setChoices((c) => ({ ...c, [keyOf(g)]: p }))}
                                    />
                                ))
                            )}
                        </View>
                    </View>
                ))}

                {/* RÉSUMÉ DE COMMANDE */}
                <View style={MAINS.coGroup}>
                    <Text style={MAINS.h4}>Résumé de commande</Text>
                    <View style={MAINS.addrCard}>
                        <View style={MAINS.row}>
                            <Text style={MAINS.h4}>Total articles ({count})</Text>
                            <Text style={MAINS.h4}>{formatAmounts(subtotal)}</Text>
                        </View>
                        <View style={MAINS.row}>
                            <Text style={MAINS.h4}>Frais de livraison</Text>
                            <Text style={MAINS.h4}>
                                {shipping.length ? formatAmounts(shipping) : "Gratuite"}
                            </Text>
                        </View>
                        {savings.length > 0 && (
                            <View style={MAINS.row}>
                                <Text style={MAINS.h2}>Vous économisez</Text>
                                <Text style={MAINS.h2}>-{formatAmounts(savings, " · -")}</Text>
                            </View>
                        )}
                        <View style={MAINS.divider} />
                        <View style={MAINS.row}>
                            <Text style={MAINS.h5}>Total</Text>
                            <Text style={MAINS.h5}>{formatAmounts(total)}</Text>
                        </View>
                    </View>
                </View>

                {/* CODE PROMO */}
                <PromoField onApply={applyPromo} />

                {/* EXPÉDITION */}
                {rows.map((g, i) => {
                    const qty = g.items.reduce((s, it) => s + it.quantity, 0);
                    return (
                        <View key={keyOf(g)} style={MAINS.coGroup}>
                            <View style={MAINS.row}>
                                <Text style={MAINS.h4}>
                                    Expédition {multi ? `${i + 1}/${rows.length} · ` : ""}{qty} article{qty > 1 ? "s" : ""}
                                </Text>
                            </View>
                            <View style={MAINS.addrCard}>
                                <View style={MAINS.prodGrid}>
                                    {g.items.map((it) => (
                                        <ProductItem key={it.key} item={it} onPress={openProduct} />
                                    ))}
                                </View>
                            </View>
                        </View>
                    );
                })}

                <Pressable style={[MAINS.center, { paddingVertical: 10 }]} onPress={() => router.back()}>
                    <Text style={MAINS.coLink}>Modifier le panier</Text>
                </Pressable>
            </ScrollView>

            {/* BUTTON BAR */}
            <View style={[MAINS.boxBar, { paddingBottom: insets.bottom + 12 }]}>
                <Button
                    title={payNow.length ? `PAYER : ${formatAmounts(payNow)}`
                        : `CONFIRMER : ${formatAmounts(total)}`} loading={loading}
                    disabled={blocked}
                    onPress={confirmOrder}
                />
            </View>
        </View>
    );
}