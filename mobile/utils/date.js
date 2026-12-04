const SHORT = [
    "janv.", "févr.",
    "mars", "avr.",
    "mai", "juin",
    "juil.", "août",
    "sept.", "oct.",
    "nov.", "déc."
];
const pad = (n) => String(n).padStart(2, "0");

export const formatDateTime = (iso) => {
    const d = new Date(iso);
    return `${d.getDate()} ${SHORT[d.getMonth()]} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
};


export const formatDateTimeFull = (iso) => {
    const d = new Date(iso);
    return `${pad(d.getDate())} ${SHORT[d.getMonth()]} ${d.getFullYear()} · ${pad(d.getHours())}:${pad(d.getMinutes())}`;
};