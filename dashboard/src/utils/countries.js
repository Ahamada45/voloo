let names;
try {
    names = new Intl.DisplayNames(["fr"], { type: "region" });
} catch {
    names = null;
}

export const countryName = (code) => {
    try {
        return names?.of(code) ?? code;
    } catch {
        return code;
    }
}