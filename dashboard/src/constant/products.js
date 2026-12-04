export const PAGE_SIZE = 10;

export const PRODUCT_STATUS = {
    draft: { label: "Brouillon", className: "bg-gray text-secondary" },
    pending: { label: "À valider", className: "bg-warning/15 text-warning" },
    published: { label: "Publié", className: "bg-yello text-green" },
    rejected: { label: "Refusé", className: "bg-badge/10 text-badge" },
    archived: { label: "Archivé", className: "bg-gray text-secondary" },
};

export const PRODUCT_FILTERS = [
    { value: "pending", label: "À valider" },
    { value: "published", label: "Publiés" },
    { value: "rejected", label: "Refusés" },
];

export const MY_PRODUCT_FILTERS = [
    { value: "all", label: "Tous les statuts" },
    { value: "draft", label: "Brouillons" },
    { value: "pending", label: "À valider" },
    { value: "published", label: "Publiés" },
    { value: "rejected", label: "Refusés" },
];

export const stockOf = (p) => (p.variants?.length ? p.variants.reduce((n, v) => n + v.stock, 0) : p.stock);