import { useCallback, useEffect, useState } from "react";

export function useApiList(fetcher, { pageSize = 10, initialFilters = {} } = {}) {
    const [search, setSearchValue] = useState("");
    const [debounced, setDebounced] = useState("");
    const [filters, setFilters] = useState(initialFilters);
    const [page, setPage] = useState(1);
    const [reloadKey, setReloadKey] = useState(0);
    const [result, setResult] = useState({ key: "", data: null, error: "" });

    useEffect(() => {
        const timer = setTimeout(() => setDebounced(search.trim()), 350);
        return () => clearTimeout(timer);
    }, [search]);

    const key = JSON.stringify([page, pageSize, debounced, filters, reloadKey]);

    useEffect(() => {
        let active = true;
        fetcher({ page, limit: pageSize, search: debounced, ...filters })
            .then((data) => active && setResult({ key, data, error: "" }))
            .catch((err) => active && setResult((r) => ({ key, data: r.data, error: err.message })));
        return () => {
            active = false;
        };
    }, [fetcher, page, pageSize, debounced, filters, key]);

    const setSearch = useCallback((value) => {
        setSearchValue(value);
        setPage(1);
    }, []);

    const setFilter = useCallback((name, value) => {
        setFilters((f) => ({ ...f, [name]: value }));
        setPage(1);
    }, []);

    const reload = useCallback(() => setReloadKey((k) => k + 1), []);

    return {
        items: result.data?.items ?? [],
        total: result.data?.total ?? 0,
        data: result.data,
        loading: result.key !== key,
        error: result.error,
        search, setSearch,
        filters, setFilter,
        page, setPage, pageSize,
        reload,
    };
}