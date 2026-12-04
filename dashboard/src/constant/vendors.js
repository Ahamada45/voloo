export const PAGE_SIZE = 8;

export const STATUS = {
  active: { label: "Approuvé", className: "bg-yello text-green" },
  pending: { label: "En attente", className: "bg-warning/15 text-warning" },
  suspended: { label: "Suspendu", className: "bg-badge/10 text-badge" },
  rejected: { label: "Rejeté", className: "bg-gray text-secondary" },
};

export const STATUS_OPTIONS = [
  { value: "all", label: "Tous les statuts" },
  ...Object.entries(STATUS).map(([value, s]) => ({ value, label: s.label })),
];

export const TYPES = {
  individual: "Particulier",
  company: "Entreprise"
};