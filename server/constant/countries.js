const isoCountries = require("i18n-iso-countries");
const { getCountries, getCountryCallingCode } = require("libphonenumber-js");

isoCountries.registerLocale(require("i18n-iso-countries/langs/fr.json"));

const BLOCKED_COUNTRIES = [];

const DIAL_CODES = {};
for (const code of getCountries()) {
    if (!isoCountries.isValid(code) || BLOCKED_COUNTRIES.includes(code)) continue;
    try {
        DIAL_CODES[code] = `+${getCountryCallingCode(code)}`;
    } catch { }
}

const COUNTRIES = Object.keys(DIAL_CODES).sort();
const getCountryName = (code) => isoCountries.getName(code, "fr") ?? code;

module.exports = { COUNTRIES, DIAL_CODES, BLOCKED_COUNTRIES, getCountryName, countries: isoCountries };