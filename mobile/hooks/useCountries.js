import { useEffect, useMemo, useState } from "react";
import { COUNTRIES } from "@/constant/countries";
import { fetchCountries } from "@/services/countries";

let delivering = null;
let pending = null;

const load = () => {
    pending ??= fetchCountries()
        .then((list) => (delivering = new Set(list.filter((c) => c.delivers).map((c) => c.code))))
        .catch(() => null)
        .finally(() => { pending = null; });
    return pending;
};

export const preloadCountries = () => {
    if (!delivering) load();
};

export function useCountries() {
    const [set, setSet] = useState(delivering);

    useEffect(() => {
        if (delivering) return;
        let alive = true;
        load().then((s) => alive && s && setSet(s));
        return () => { alive = false; };
    }, []);

    const countries = useMemo(
        () => COUNTRIES.map((c) => ({ ...c, delivers: !!set?.has(c.code) })),
        [set]
    );
    const getCountry = (code) => countries.find((c) => c.code === code) ?? null;

    return { countries, getCountry };
}