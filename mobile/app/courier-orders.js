import { useEffect, useState } from "react";
import { FlatList, Pressable, Text, View } from "react-native";
import { useRouter } from "expo-router";
import { PackageOpen, WifiOff } from "lucide-react-native";
import { MAINS } from "@/constant/main";
import EmptyState from "@/components/ui/emptyState";
import Loader from "@/components/ui/loader";
import CourierGate from "@/components/courier/courierGate";
import CourierParcelCard from "@/components/courier/courierParcelCard";
import { useAuth } from "@/context/authContext";
import { useCourierParcels } from "@/hooks/useCourierParcels";
import { useRefreshControl } from "@/hooks/useRefreshControl";
import { getErrorMessage } from "@/services/api";

const FILTERS = [
    { key: "todo", label: "À livrer", status: undefined },
    { key: "route", label: "En route", status: "shipped" },
    { key: "done", label: "Livrées", status: "delivered" },
];

function ParcelsList() {
    const router = useRouter();
    const { refresh } = useAuth();
    const [filter, setFilter] = useState(FILTERS[0]);
    const { items, loading, error, loadMore, reload } = useCourierParcels(filter.status);
    const refreshControl = useRefreshControl(reload);

    useEffect(() => {
        if (error?.status === 403) refresh().catch(() => { });
    }, [error, refresh]);

    return (
        <View style={MAINS.field}>
            <View style={[MAINS.optionRow, { paddingHorizontal: 16, paddingVertical: 12 }]}>
                {FILTERS.map((f) => {
                    const active = filter.key === f.key;
                    return (
                        <Pressable
                            key={f.key}
                            style={[MAINS.optionChip, active && MAINS.optionChipActive]}
                            onPress={() => setFilter(f)}
                        >
                            <Text style={[MAINS.optionChipText, active && MAINS.optionChipTextActive]}>{f.label}</Text>
                        </Pressable>
                    );
                })}
            </View>

            <FlatList
                data={items}
                keyExtractor={(p) => p.id}
                contentContainerStyle={[MAINS.cartList, { paddingTop: 0 }, items.length === 0 && { flexGrow: 1 }]}
                showsVerticalScrollIndicator={false}
                refreshControl={refreshControl}
                onEndReached={loadMore}
                onEndReachedThreshold={0.4}
                renderItem={({ item }) => (
                    <CourierParcelCard parcel={item} onPress={(p) => router.push(`/courier-order/${p.id}`)} />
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
                            icon={PackageOpen}
                            title="Aucune livraison"
                            text="Les colis que les boutiques vous confient apparaîtront ici."
                        />
                    )
                }
                ListFooterComponent={loading && items.length > 0 ? <Loader size="small" /> : null}
            />
        </View>
    );
}

export default function CourierOrders() {
    return (
        <CourierGate title="Mes livraisons">
            <ParcelsList />
        </CourierGate>
    );
}