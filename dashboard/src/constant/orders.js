export const PAGE_SIZE = 10;

export const ORDER_STATUS = {
    awaiting_payment: { label: "En attente de paiement", className: "bg-warning/15 text-warning" },
    confirmed: { label: "À traiter", className: "bg-light text-orange" },
    preparing: { label: "En préparation", className: "bg-primary/15 text-primary" },
    shipped: { label: "Expédié", className: "bg-warning/15 text-warning" },
    delivered: { label: "Livré", className: "bg-yello text-green" },
    cancelled: { label: "Annulé", className: "bg-badge/10 text-badge" },
    returned: { label: "Retourné", className: "bg-gray text-secondary" },
};

export const ORDER_FILTERS = [
    { value: "all", label: "Tous les statuts" },
    { value: "confirmed", label: "À traiter" },
    { value: "preparing", label: "En préparation" },
    { value: "shipped", label: "Expédiées" },
    { value: "delivered", label: "Livrées" },
    { value: "cancelled", label: "Annulées" },
];

export const PAYMENT_LABELS = {
    cod: "Paiement à la livraison",
    card: "Carte bancaire",
    bank: "Virement bancaire",
    paypal: "PayPal",
};