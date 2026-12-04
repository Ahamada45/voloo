
import { useMemo } from "react";
import { FlatList, Pressable, Text, View } from "react-native";
import { useRouter } from "expo-router";
import { EllipsisVertical, MapPin, Search, ShoppingBasket } from "lucide-react-native";
import { MAINS } from "@/constant/main";
import { COLORS } from "@/constant/theme";
import { MESSAGES } from "@/constant/messages";
import Header from "@/components/navs/header";
import Button from "@/components/ui/button";
import EmptyState from "@/components/ui/emptyState";
import CartLine from "@/components/cart/cartLine";
import { useAuth } from "@/context/authContext";
import { useCart } from "@/context/cartContext";
import { useToast } from "@/context/feedbackContext";
import { useCartActions } from "@/hooks/useCartActions";
import { useDestination } from "@/hooks/useDestination";
import { useOpenProduct } from "@/hooks/useOpenProduct";
import { useOpenSearch } from "@/hooks/useOpenSearch";
import { groupByShop } from "@/utils/cart";
import { formatAmounts } from "@/utils/format";
import { sumByCurrency } from "@/utils/money";

export default function Panier() {
    const router = useRouter();
    const toast = useToast();
    const { user } = useAuth();
    const openProduct = useOpenProduct();
    const openSearch = useOpenSearch();
    const { items, count } = useCart();
    const { changeQuantity } = useCartActions();

    const destination = useDestination();
    const groups = useMemo(() => groupByShop(items, destination.code), [items, destination.code]);
    const blocked = groups.some((g) => !g.deliverable);
    // const total = groups.reduce((sum, g) => sum + g.total, 0);
    const total = sumByCurrency(groups, (g) => g.currency, (g) => g.total).filter((a) => a.amount > 0);
    const mixed = total.length > 1;

    const handleOrder = () => {
        if (!user) {
            toast.info(MESSAGES.order.needLogin);
            router.push("/login");
            return;
        }
        router.push("/checkout");
    };

    return (
        <View style={MAINS.container}>
            <Header
                title={`Panier ${count > 0 ? `(${count})` : ""}`}
                iconRight={[
                    { icon: Search, onPress: openSearch },
                    { icon: EllipsisVertical, onPress: () => { } },
                ]}
            />

            <FlatList
                data={groups}
                keyExtractor={(g) => g.shop?.id ?? "none"}
                contentContainerStyle={[MAINS.cartList, groups.length === 0 && { flexGrow: 1, paddingHorizontal: 0 }]}
                showsVerticalScrollIndicator={false}
                renderItem={({ item: g }) => (
                    <View style={MAINS.cartGroup}>
                        {g.items.map((it) => (
                            <CartLine
                                key={it.key}
                                item={it}
                                onPress={openProduct}
                                onChangeQuantity={(q) => changeQuantity(it, q)}
                            />
                        ))}
                        {!g.deliverable && (
                            <Text style={MAINS.cartWarn}>
                                Cette boutique ne livre pas vers {destination.country?.name}. Retirez ses articles pour commander.
                            </Text>
                        )}
                    </View>
                )}
                ListHeaderComponent={
                    items.length > 0 ? (
                        <Pressable style={MAINS.destBar} onPress={() => router.push("/addresses")}>
                            <MapPin size={16} color={COLORS.orange} />
                            <Text style={MAINS.checkText}>
                                Livraison vers : <Text style={{ fontWeight: "700" }}>{destination.country?.name}</Text>
                            </Text>
                            <Text style={MAINS.authLink}>Changer</Text>
                        </Pressable>
                    ) : null
                }
                ListEmptyComponent={
                    <EmptyState
                        icon={ShoppingBasket}
                        title="Votre panier est vide !"
                        text="Parcourez notre catalogue et découvrez nos meilleures offres du moment."
                        actionLabel="Découvrir nos produits"
                        onAction={() => router.replace("/")}
                    />
                }
            />

            {items.length > 0 && (
                <View style={MAINS.boxBar}>
                    {mixed && (
                        <Text style={[MAINS.span, { textAlign: "center" }]}>
                            Total : {formatAmounts(total)}
                        </Text>
                    )}
                    <Button
                        title={mixed ? "COMMANDER" : `COMMANDER : ${formatAmounts(total)}`}
                        disabled={blocked}
                        onPress={handleOrder}
                    />
                </View>
            )}
        </View>
    );
}