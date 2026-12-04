import { useCallback, useEffect, useRef, useState } from "react";

export function usePagination(fetchPage, pageSize = 8, deps = []) {
    const [items, setItems] = useState([]);
    const [loading, setLoading] = useState(true);
    const [loadingMore, setLoadingMore] = useState(false);
    const [error, setError] = useState(null);

    const page = useRef(1);
    const busy = useRef(false);
    const hasMore = useRef(true);
    const series = useRef(0);
    const fetchRef = useRef(fetchPage);
    fetchRef.current = fetchPage;

    const load = useCallback(async (reset = false) => {
        if (reset) {
            series.current += 1;
            page.current = 1;
            hasMore.current = true;
            busy.current = false;
        }
        if (busy.current || !hasMore.current) return;

        const mine = series.current;
        busy.current = true;
        if (reset) {
            setLoading(true);
            setError(null);
        } else {
            setLoadingMore(true);
        }

        try {
            const data = await fetchRef.current(page.current);
            if (mine !== series.current) return;
            hasMore.current = data.length >= pageSize;
            page.current += 1;
            setItems((prev) => (reset ? data : [...prev, ...data]));
        } catch (err) {
            if (mine !== series.current) return;
            if (typeof err.status !== "number") console.error("Chargement :", err);  
            setError(err);
        } finally {
            if (mine === series.current) {
                busy.current = false;
                setLoading(false);
                setLoadingMore(false);
            }
        }
    }, [pageSize]);

    useEffect(() => {
        setItems([]);
        load(true);
    }, deps);

    return {
        items, loading, loadingMore, error,
        loadMore: () => load(false),
        refresh: () => load(true),
    };
}