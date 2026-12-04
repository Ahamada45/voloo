import DataTable from "@/components/ui/DataTable";
import MobileCard from "@/components/ui/MobileCard";
import { Avatar, StatusBadge, TypeBadge } from "./Badges";

const fmt = (d) => new Date(d).toLocaleDateString("fr-FR");

const COLUMNS = [
    {
        key: "name",
        header: "Vendeur",
        render: (v) => (
            <div className="flex items-center gap-3">
                <Avatar name={v.name} />
                <div className="min-w-0">
                    <p className="font-semibold">{v.name}</p>
                    <p className="truncate text-xs text-inactive">{v.email}</p>
                </div>
            </div>
        ),
    },
    { key: "shop", header: "Boutique" },
    { key: "country", header: "Pays" },
    { key: "status", header: "Statut", render: (v) => <StatusBadge status={v.status} /> },
    { key: "createdAt", header: "Créée le", render: (v) => fmt(v.createdAt) },
    { key: "type", header: "Type", render: (v) => <TypeBadge type={v.type} /> },
];

export default function VendorList({ toolbar, vendors, loading, selectedId, onSelect, total, page, pageSize, onPage }) {
    return (
        <div>
            {toolbar}
            <div className={loading ? "opacity-60 transition-opacity" : ""}>
                <DataTable
                    columns={COLUMNS}
                    rows={vendors}
                    selectedId={selectedId}
                    onSelect={onSelect}
                    emptyMessage={loading ? "Chargement..." : "Aucun vendeur trouvé"}
                    pagination={{ page, total, pageSize, onPage, label: "vendeurs" }}
                    renderCard={(v) => (
                        <MobileCard
                            avatar={<Avatar name={v.name} />}
                            title={v.name}
                            subtitle={v.email}
                            badge={<StatusBadge status={v.status} />}
                        >
                            <p>{v.shop} · {v.country}</p>
                            <TypeBadge type={v.type} />
                            <p className="text-xs text-inactive">Créée le {fmt(v.createdAt)}</p>
                        </MobileCard>
                    )}
                />
            </div>
        </div>
    );
}