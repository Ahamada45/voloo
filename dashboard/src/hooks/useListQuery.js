import { useMemo, useState } from "react";

export function useListQuery({ items, searchKeys = [], initialFilters = {}, pageSize = 10 }) {
    const [search, setSearchState] = useState("");
    const [filters, setFilters] = useState(initialFilters);
    const [page, setPage] = useState(1);

    const filtered = useMemo(() => {
        const q = search.trim().toLowerCase();
        return items.filter((item) => {
            const okFilters = Object.entries(filters).every(
                ([key, value]) => value === "all" || item[key] === value
            );
            const okSearch =
                !q || searchKeys.some((key) => String(item[key] ?? "").toLowerCase().includes(q));
            return okFilters && okSearch;
        });
    }, [items, search, filters, searchKeys]);

    const setSearch = (value) => {
        setSearchState(value);
        setPage(1);
    };

    const setFilter = (key, value) => {
        setFilters((f) => ({ ...f, [key]: value }));
        setPage(1);
    };

    return {
        search,
        setSearch,
        filters,
        setFilter,
        page,
        setPage,
        pageSize,
        total: filtered.length,
        pageItems: filtered.slice((page - 1) * pageSize, page * pageSize),
    };
}