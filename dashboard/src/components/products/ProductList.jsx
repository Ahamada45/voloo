import { Package } from "lucide-react";
import DataTable from "@/components/ui/DataTable";
import MobileCard from "@/components/ui/MobileCard";
import { PRODUCT_STATUS, stockOf } from "@/constant/products";
import { formatMoney } from "@/utils/money";

export function ProductBadge({ status }) {
    const s = PRODUCT_STATUS[status] ?? PRODUCT_STATUS.draft;
    return (
        <span className={`inline-flex whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-medium ${s.className}`}>
            {s.label}
        </span>
    );
}

function Thumb({ src }) {
    return src ? (
        <img src={src} alt="" className="h-11 w-11 shrink-0 rounded-lg bg-gray object-cover" />
    ) : (
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-gray text-muted">
            <Package size={18} />
        </div>
    );
}

const date = (d) => new Date(d).toLocaleDateString("fr-FR");

export default function ProductList({ toolbar, products, categoryNames, showShop = true, loading, selectedId, onSelect, total, page, pageSize, onPage }) {
    const columns = [
        {
            key: "name",
            header: "Produit",
            render: (p) => (
                <div className="flex items-center gap-3">
                    <Thumb src={p.images?.[0]} />
                    <div className="min-w-0">
                        <p className="max-w-\[220px\] truncate font-semibold">{p.name}</p>
                        <p className="text-xs text-inactive">{categoryNames[p.categoryId] ?? p.categoryId}</p>
                    </div>
                </div>
            ),
        },
        { key: "shop", header: "Boutique", render: (p) => p.shop?.name ?? "—" },
        {
            key: "prix",
            header: "Prix",
            render: (p) => (
                <div>
                    <p className="font-semibold">{formatMoney(p.prix, p.shop?.currency)}</p>
                    {p.prixold && <p className="text-xs text-inactive line-through">{formatMoney(p.prixold, p.shop?.currency)}</p>}
                </div>
            ),
        },
        { key: "stock", header: "Stock", render: (p) => stockOf(p) },
        { key: "status", header: "Statut", render: (p) => <ProductBadge status={p.status} /> },
        { key: "createdAt", header: "Soumis le", render: (p) => date(p.createdAt) },
    ];

    return (
        <div>
            {toolbar}
            <div className={loading ? "opacity-60 transition-opacity" : ""}>
                <DataTable
                    columns={showShop ? columns : columns.filter((c) => c.key !== "shop")}
                    rows={products}
                    selectedId={selectedId}
                    onSelect={onSelect}
                    emptyMessage={loading ? "Chargement..." : "Aucun produit ici"}
                    pagination={{ page, total, pageSize, onPage, label: "produits" }}
                    renderCard={(p) => (
                        <MobileCard
                            avatar={<Thumb src={p.images?.[0]} />}
                            title={p.name}
                            subtitle={showShop ? p.shop?.name : categoryNames[p.categoryId] ?? p.categoryId}
                            badge={<ProductBadge status={p.status} />}
                        >
                            <p>{formatMoney(p.prix, p.shop?.currency)} · stock {stockOf(p)}</p>
                            <p className="text-xs text-inactive">{categoryNames[p.categoryId] ?? p.categoryId} · {date(p.createdAt)}</p>
                        </MobileCard>
                    )}
                />
            </div>
        </div>
    );
}