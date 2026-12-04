import { useAddresses } from "@/context/addressContext";
import { DEFAULT_COUNTRY, getCountry } from "@/constant/countries";

export function useDestination() {
    const { defaultAddress } = useAddresses();
    const code = defaultAddress?.country ?? DEFAULT_COUNTRY.code;
    return { code, country: getCountry(code), address: defaultAddress };
}