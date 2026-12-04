require("module-alias/register");

const { PAYMENTS } = require("@/constant/payments");

const TSHIRT = [
    "https://veranoclothing.ma/cdn/shop/files/DINO-T-shirt-Grenat-100-Coton-Homme.jpg?v=1751381924",
    "https://www.fatherandsons.fr/cdn/shop/files/tee-shirt-manches-courtes-bordeaux-01111000_02-pa_7221a8ff-9dd5-4e4e-8202-08225db86cee.jpg?v=1787144105&width=500",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRvFsHjh514d0Q6pbNuzou42FC6-CvaI2y7lXD-4bjTJe61nxXpch9fQ1I&s=10",
    "https://media.mango.com/is/image/punto/17057767-42-900?wid=2048",
];

// adapte les slugs et les icônes à ton constant/categoryes.js de l'application
const categories = [
    { slug: "phones", label: "Téléphones", icon: "Smartphone", order: 1 },
    { slug: "mode", label: "Mode", icon: "Shirt", order: 2 },
    { slug: "maison", label: "Maison", icon: "Sofa", order: 3 },
    { slug: "beaute", label: "Beauté", icon: "Sparkles", order: 4 },
    { slug: "sport", label: "Sport", icon: "Dumbbell", order: 5 },
    { slug: "bebe", label: "Bébé", icon: "Baby", order: 6 },
    { slug: "auto", label: "Auto", icon: "Car", order: 7 },
    { slug: "epicerie", label: "Épicerie", icon: "ShoppingBasket", order: 8 },
];

const vendors = [
    { key: "tech", name: "Vendeur Tech", email: "vendeur.tech@voloo.test", phone: "+212600000101" },
    { key: "mode", name: "Vendeur Mode", email: "vendeur.mode@voloo.test", phone: "+212600000102" },
    { key: "maison", name: "Vendeur Maison", email: "vendeur.maison@voloo.test", phone: "+212600000103" },
];

const shops = [
    {
        key: "tech", name: "Tech Maroc", country: "MA", rating: { average: 4.6, count: 312 },
        zones: [
            { countries: ["MA"], fee: 30, freeAbove: 1500, days: [2, 4], payments: [PAYMENTS.COD, PAYMENTS.CARD, PAYMENTS.BANK] },
            { countries: ["KM"], fee: 150, days: [7, 14], payments: [PAYMENTS.CARD, PAYMENTS.BANK, PAYMENTS.PAYPAL] },
            { countries: ["FR"], fee: 15, days: [5, 10], payments: [PAYMENTS.CARD, PAYMENTS.BANK, PAYMENTS.PAYPAL] },
        ],
    },
    {
        key: "mode", name: "Atlas Mode", country: "MA", rating: { average: 4.2, count: 87 },
        zones: [{ countries: ["MA"], fee: 25, freeAbove: 300, days: [3, 5], payments: [PAYMENTS.COD, PAYMENTS.CARD, PAYMENTS.BANK] }],
    },
    {
        key: "maison", name: "Maison Chaabi", country: "MA", rating: { average: 4.8, count: 45 },
        zones: [{ countries: ["MA"], fee: 0, days: [1, 3], payments: [PAYMENTS.COD, PAYMENTS.CARD, PAYMENTS.BANK] }],
    },
];

// ordre d'affichage : le premier de la liste apparaît en premier dans l'application
const products = [
    {
        shop: "tech", category: "phones", name: "Smartphone 128 Go écran 6,5\"", prix: 1890, prixold: 2290, stock: 15,
        description: "Écran 6,5 pouces, 128 Go de stockage, double caméra",
        images: ["https://m.media-amazon.com/images/I/61Ph7+BCqsL._AC_UF1000,1000_QL80_.jpg"],
        rating: { average: 4.5, count: 128 },
    },
    {
        shop: "tech", category: "phones", name: "Écouteurs sans fil Bluetooth", prix: 199, prixold: 299, stock: 30,
        description: "Écouteurs Bluetooth avec boîtier de charge.",
        images: ["https://cdn.gigabit.ma/gigabit/900028/500/ecouteurs-sans-fil-bluetooth-black-shark-t24-1772343487100-3qul44.jpg"],
    },
    {
        shop: "mode", category: "mode", name: "T-shirt coton homme", prix: 89.54, images: TSHIRT,
        description: "T-shirt 100 % coton, coupe classique.",
        rating: { average: 4.1, count: 56 },
        variants: [
            { key: "rouge-m", color: { label: "Rouge", hex: "#8c2843", image: TSHIRT[0] }, size: "M", stock: 4 },
            { key: "noir-l", color: { label: "Noir", hex: "#231e21", image: TSHIRT[1] }, size: "L", stock: 10 },
            { key: "blanc-m", color: { label: "Blanc", hex: "#FFFFFF", image: TSHIRT[2] }, size: "M", stock: 10 },
            { key: "kaki-xl", color: { label: "Kaki", hex: "#c4c6a2", image: TSHIRT[3] }, size: "XL", stock: 2 },
        ],
    },
    {
        shop: "mode", category: "mode", name: "Robe d'été fleurie légère", prix: 249, prixold: 329,
        description: "Robe légère à motif floral.",
        images: ["https://pix.bonprix.pl/imgc/0/0/2/6/0/2/3/8/4/7/_640/26023847/robe-douce-en-jersey-viscose-blanc-bleu-floral.webp"],
        variants: [
            { key: "gris", color: { label: "Gris", hex: "#a6b4bf" }, stock: 5 },
            { key: "bleu", color: { label: "Bleu", hex: "#2563EB" }, stock: 2 },
        ],
    },
    {
        shop: "mode", category: "mode", name: "Robe d'été fleurie", prix: 249, prixold: 329.5,
        description: "Robe mi-longue à fleurs.",
        images: ["https://cache.cosmopolitan.fr/data/photo/w680_ci/68/robe-a-fleurs-midi-la-redoute.jpg"],
        variants: [
            { key: "s", size: "S", stock: 3 },
            { key: "m", size: "M", stock: 6 },
        ],
    },
    {
        shop: "maison", category: "maison", name: "Lampe de chevet LED", prix: 329.85, stock: 20,
        description: "Lampe de chevet rechargeable à variantes tactile.",
        images: ["https://image.made-in-china.com/365f3j00baGiMQRdJcuB/Lampe-de-chevet-moderne-en-acrylique-transparent-avec-LED-contr-le-tactile-rechargeable-nouvelle-lampe-en-cristal-sans-fil-romantique-pour-la-maison-et-les-restaurants.webp"],
    },
    { shop: "maison", category: "beaute", name: "Sérum visage vitamine C", prix: 159, prixold: 199, stock: 8, description: "Sérum éclat à la vitamine C." },
    { shop: "maison", category: "sport", name: "Tapis de yoga antidérapant", prix: 119, stock: 12, description: "Tapis antidérapant, épaisseur 6 mm." },
    { shop: "maison", category: "epicerie", name: "Huile d'argan alimentaire 250 ml", prix: 99, stock: 40, description: "Huile d'argan alimentaire, pressée à froid." },
];

module.exports = { categories, vendors, shops, products };