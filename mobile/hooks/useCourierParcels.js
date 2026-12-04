import { useCallback, useRef, useState } from "react";
import { useFocusEffect } from "expo-router";
import { fetchCourierParcels } from "@/services/courier";

export function useCourierParcels(status) {
    const [result, setResult] = useState({ status: undefined, items: [], hasMore: false, loaded: false });
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const pageRef = useRef(1);
    const requestRef = useRef(0);

    const load = useCallback(
        async (page = 1) => {
            const request = ++requestRef.current;
            setLoading(true);
            try {
                const res = await fetchCourierParcels({ page, status });
                if (request !== requestRef.current) return;
                setResult((r) => ({
                    status,
                    items: page === 1 || r.status !== status ? res.items : [...r.items, ...res.items],
                    hasMore: res.hasMore,
                    loaded: true,
                }));
                setError(null);
                pageRef.current = page;
            } catch (err) {
                if (request === requestRef.current) setError(err);
            } finally {
                if (request === requestRef.current) setLoading(false);
            }
        },
        [status]
    );

    useFocusEffect(
        useCallback(() => {
            load(1);
        }, [load])
    );

    const current = result.loaded && result.status === status;
    return {
        items: current ? result.items : [],
        loading,
        error,
        reload: () => load(1),
        loadMore: () => {
            if (current && result.hasMore && !loading) load(pageRef.current + 1);
        },
    };
}