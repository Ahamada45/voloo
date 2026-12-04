export const toQuery = (params = {}) => {
    const sp = new URLSearchParams();
    for (const [key, value] of Object.entries(params)) {
        if (value !== undefined && value !== null && value !== "" && value !== "all") sp.set(key, value);
    }
    const s = sp.toString();
    return s ? `?${s}` : "";
};