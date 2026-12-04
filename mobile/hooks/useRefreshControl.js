import { useState, useCallback } from "react";
import { RefreshControl } from "react-native";
import { COLORS } from "@/constant/theme";

export function useRefreshControl(onRefresh) {
    const [refreshing, setRefreshing] = useState(false);

    const handleRefresh = useCallback(async () => {
        setRefreshing(true);
        try {
            await onRefresh?.();
        } finally {
            setRefreshing(false);
        }
    }, [onRefresh]);

    return (
        <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            colors={[COLORS.orange]}
            tintColor={COLORS.orange}
        />
    );
}