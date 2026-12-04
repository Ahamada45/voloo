import { useMemo, useState } from "react";
import { FlatList, Pressable, Text, View } from "react-native";
import { useRouter } from "expo-router";
import { PackageOpen } from "lucide-react-native";
import { MAINS } from "@/constant/main";
import Header from "@/components/navs/header";
import EmptyState from "@/components/ui/emptyState";
import OrderCard from "@/components/orders/orderCard";
import { useOrders } from "@/context/orderContext";
import { orderBucket } from "@/utils/orders";
import { useFocusEffect } from "expo-router";
import { useCallback } from "react";
import { useRefreshControl } from "@/hooks/useRefreshControl";

const FILTERS = [
    { key: "all", label: "Toutes" },
    { key: "active", label: "En cours" },
    { key: "delivered", label: "Livrées" },
    { key: "cancelled", label: "Annulées" },
];

export default function Orders() {
    const router = useRouter();
    const { orders, refresh } = useOrders();
    const [filter, setFilter] = useState("all");

    const data = useMemo(
        () => (filter === "all" ? orders : orders.filter((o) => orderBucket(o) === filter)),
        [orders, filter]
    );

    useFocusEffect(useCallback(() => { refresh().catch(() => { }); }, [refresh]));
    const refreshControl = useRefreshControl(refresh)


    return (
        <View style={MAINS.container}>
            <Header showBack title="Mes commandes" />

            <View style={[MAINS.optionRow, { paddingHorizontal: 16, paddingVertical: 12 }]}>
                {FILTERS.map((f) => {
                    const active = filter === f.key;
                    return (
                        <Pressable
                            key={f.key}
                            style={[MAINS.optionChip, active && MAINS.optionChipActive]}
                            onPress={() => setFilter(f.key)}
                        >
                            <Text style={[MAINS.optionChipText, active && MAINS.optionChipTextActive]}>{f.label}</Text>
                        </Pressable>
                    );
                })}
            </View>

            <FlatList
                data={data}
                keyExtractor={(o) => o.id}
                contentContainerStyle={[MAINS.cartList, { paddingTop: 0, }, data.length === 0 && { flexGrow: 1 }]}
                showsVerticalScrollIndicator={false}
                renderItem={({ item }) =>
                    <OrderCard order={item} onPress={(o) => router.push(`/order/${o.id}`)} />}
                ListEmptyComponent={
                    <EmptyState
                        icon={PackageOpen}
                        title={filter === "all" ? "Aucune commande" : "Aucune commande ici"}
                        text={filter === "all" ? "Vos commandes apparaîtront ici." : "Aucune commande ne correspond à ce filtre."}
                        actionLabel={filter === "all" ? "Découvrir nos produits" : undefined}
                        onAction={() => router.replace("/")}
                        style={{ paddingHorizontal: 0 }}
                    />
                }
                refreshControl={refreshControl}
            />
        </View>
    );
}