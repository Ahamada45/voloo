let counter = 0;

export const newVariant = () => ({
    id: `r${++counter}`,
    key: "",
    colorLabel: "",
    colorHex: "#000000",
    size: "",
    stock: "0",
    image: "",
});