import { SHOPS } from "@/constant/shops";

export const PRODUCTS = [
    {
        id: "p1",
        categoryId: "phones",
        name: "Smartphone 128 Go écran 6,5\"",
        prix: 1890,
        prixold: 2290,
        image: "https://m.media-amazon.com/images/I/61Ph7+BCqsL._AC_UF1000,1000_QL80_.jpg",
        description: "Écran 6,5 pouces, 128 Go de stockage, double caméra",
        shop: SHOPS.tech,
        stock: 3
    },
    {
        id: "p2",
        categoryId: "phones",
        name: "Écouteurs sans fil Bluetooth",
        prix: 199,
        prixold: 299,
        image: "https://cdn.gigabit.ma/gigabit/900028/500/ecouteurs-sans-fil-bluetooth-black-shark-t24-1772343487100-3qul44.jpg",
        shop: SHOPS.mode,
        stock: 11
    },

    // COULEUR + TAILLE
    {
        id: "p3",
        categoryId: "mode",
        name: "T-shirt coton homme",
        prix: 89.54,
        image: "https://veranoclothing.ma/cdn/shop/files/DINO-T-shirt-Grenat-100-Coton-Homme.jpg?v=1751381924",
        images: [
            "https://www.fatherandsons.fr/cdn/shop/files/tee-shirt-manches-courtes-bordeaux-01111000_02-pa_7221a8ff-9dd5-4e4e-8202-08225db86cee.jpg?v=1787144105&width=500",
            "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRvFsHjh514d0Q6pbNuzou42FC6-CvaI2y7lXD-4bjTJe61nxXpch9fQ1I&s=10",
            "https://media.mango.com/is/image/punto/17057767-42-900?wid=2048"
        ],
        variants: [
            { id: "rouge-m", color: { label: "Rouge", hex: "#8c2843" }, size: "M", stock: 4 },
            { id: "noir-l", color: { label: "Noir", hex: "#231e21" }, size: "L", stock: 10 },
            { id: "gaune", color: { label: "Gaune", hex: "#FFFFFF" }, size: "M", stock: 10 },
            { id: "blanc-l", color: { label: "Blanc", hex: "#c4c6a2" }, size: "XL", stock: 2 },
        ],
        shop: SHOPS.tech
    },

    // COULEUR SEULE
    {
        id: "p4",
        categoryId: "mode",
        name: "Robe d'été fleurie Lorem Ipsum is simply dummy text of the printing and typesetting",
        prix: 249,
        prixold: 329,
        image: "https://pix.bonprix.pl/imgc/0/0/2/6/0/2/3/8/4/7/_640/26023847/robe-douce-en-jersey-viscose-blanc-bleu-floral.webp",
        variants: [
            { id: "noir", color: { label: "Noir", hex: "#a6b4bf" }, stock: 5 },
            { id: "bleu", color: { label: "Bleu", hex: "#2563EB" }, stock: 2 },
        ]
    },

    // TAILLE SEULE
    {
        id: "p5",
        categoryId: "mode",
        name: "Robe d'été fleurie",
        prix: 249,
        prixold: 329.50,
        image: "https://cache.cosmopolitan.fr/data/photo/w680_ci/68/robe-a-fleurs-midi-la-redoute.jpg",
        variants: [
            { id: "s", size: "S", stock: 3 },
            { id: "m", size: "M", stock: 6 },
        ],
        shop: SHOPS.tech
    },

    {
        id: "p6",
        categoryId: "maison",
        name: "Lampe de chevet LED",
        prix: 329.85,
        image: "https://image.made-in-china.com/365f3j00baGiMQRdJcuB/Lampe-de-chevet-moderne-en-acrylique-transparent-avec-LED-contr-le-tactile-rechargeable-nouvelle-lampe-en-cristal-sans-fil-romantique-pour-la-maison-et-les-restaurants.webp",
        stock: 20,
        shop: SHOPS.mode
    },

    {
        id: "p7",
        categoryId: "beaute",
        shop: SHOPS.maison,
        name: "Sérum visage vitamine C",
        image: "https://lilyanabeauty.com/cdn/shop/files/ChatGPTImage31juil.2026_14_30_07.png?v=1785504638",
        prix: 159,
        prixold: 199,
        stock: 10
    },
    {
        id:
            "p8", categoryId: "sport",
        shop: SHOPS.maison,
        name: "Tapis de yoga antidérapant",
        image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRo2tzRZHeiFcogpZk8ZG93hbTMzZBgKXG70jIVlDcgmw&s",
        images: [
            "https://cdnprd.marjanemall.ma/cn0picture0products0mm/c4359e97-f568-4146-a460-d6e8344eb59c.webp",
            "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSqqhp8jU85zZDRiNxOWk0y3dHNxwRZ-V_Uy8nCwbwY4793L_b4YGioyNg&s=10",
            "https://ma.jumia.is/unsafe/fit-in/500x500/filters:fill(white)/product/47/754256/1.jpg?6189",
            "https://cdnprd.marjanemall.ma/cn0picture0products0mm/041e5fee-4a3b-4ebd-a63a-80f8d99a3a2f.webp",

        ],
        prix: 119,
        stock: 8
    },
    {
        id: "p9",
        categoryId: "epicerie",
        shop: SHOPS.maison,
        name: "Huile d'argan alimentaire 250 ml",
        image: "https://tresorsdusouk.com/cdn/shop/files/bouteille-huile-argan-bio-250ml-tresors-du-souk.webp?v=1725045236",
        prix: 99,
        stock: 5
    },
];