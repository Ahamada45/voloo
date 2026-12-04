import { API } from "@/services/api";

export async function fetchCountries() {
    const { countries } = await API("/countries", { auth: false });
    return countries
};