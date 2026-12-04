import { parsePhoneNumberFromString } from "libphonenumber-js";

export const isEmail = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim());
export const isPhone = (v) => /^\+?\d{8,15}$/.test(v.replace(/[\s.-]/g, ""));
export const isLocalPhone = (v) => /^\d{7,12}$/.test(v.replace(/[\s.-]/g, ""));

export const isPhoneValid = (local, country) =>
    !!parsePhoneNumberFromString(
        country.dial + local.replace(/[\s.-]/g, "").replace(/^0/, ""),
        country.code
    )?.isValid();