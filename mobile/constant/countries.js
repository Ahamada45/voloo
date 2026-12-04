import isoCountries from "i18n-iso-countries";
import fr from "i18n-iso-countries/langs/fr.json";
import { getCountries, getCountryCallingCode, parsePhoneNumberFromString } from "libphonenumber-js";

isoCountries.registerLocale(fr);

export const COUNTRIES = getCountries()
    .filter((code) => isoCountries.isValid(code))
    .map((code) => ({
        code,
        name: isoCountries.getName(code, "fr") ?? code,
        dial: `+${getCountryCallingCode(code)}`,
    }))
    .sort((a, b) => a.name.localeCompare(b.name, "fr"));

export const DEFAULT_COUNTRY = COUNTRIES.find((c) => c.code === "MA");

export const getCountry = (code) => COUNTRIES.find((c) => c.code === code) ?? null;
export const stripDial = (phone = "") => parsePhoneNumberFromString(phone)?.nationalNumber ?? phone;