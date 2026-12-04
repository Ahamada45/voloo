export const SHOPS = {
    tech: {
        id: "s1", name: "Tech Maroc", logo: null, country: "MA",
        rating: { average: 4.6, count: 312 },
        zones: [
            { countries: ["MA"], fee: 30, freeAbove: 1500, days: [2, 4], delay: "2-4 jours", payments: ["cod", "card"] },
            { countries: ["KM"], fee: 150, days: [7, 14], delay: "7-14 jours", payments: ["cod", "card", "bank"] },
        ],
    },
    mode: {
        id: "s2", name: "Atlas Mode", logo: null, country: "MA",
        rating: { average: 4.2, count: 87 },
        zones: [
            { countries: ["MA"], fee: 25, freeAbove: 300, days: [3, 5], delay: "3-5 jours", payments: ["cod"] },
        ],
    },
    maison: {
        id: "s3", name: "Maison Chaabi", logo: null, country: "MA",
        rating: { average: 4.8, count: 45 },
        zones: [
            { countries: ["MA"], fee: 0, days: [1, 3], delay: "1-3 jours", payments: ["cod", "card"] },
        ],
    },
};