import DataTable from "@/components/ui/DataTable";
import MobileCard from "@/components/ui/MobileCard";
import { ParcelBadge } from "@/components/orders/Badges";
import { PAYMENT_LABELS } from "@/constant/orders";
import { formatDateTime } from "@/utils/date";
import { formatMoney } from "@/utils/money";

const qtyOf = (p) => p.items.reduce((n, i) => n + i.quantity, 0);

function PaymentCell({ parcel }) {
    return (
        <div>
            <p>{PAYMENT_LABELS[parcel.payment] ?? parcel.payment}</p>
            {parcel.toCollect > 0 ? (
                <p className="text-xs font-medium text-orange">À encaisser</p>
            ) : (
                <p className={`text-xs ${parcel.paid ? "text-green" : "text-inactive"}`}>
                    {parcel.paid ? "Payé" : "Non payé"}
                </p>
            )}
        </div>
    );
}

const COLUMNS = [
    {
        key: "orderNumber",
        header: "Commande",
        render: (p) => (
            <div>
                <p className="font-semibold">#{p.orderNumber}</p>
                <p className="text-xs text-inactive">{formatDateTime(p.createdAt)}</p>
            </div>
        ),
    },
    {
        key: "customer",
        header: "Client",
        render: (p) => (
            <div>
                <p className="font-medium">{p.customer.name}</p>
            </div>
        ),
    },
    {
        key: "items",
        header: "Articles",
        render: (p) => (
            <div className="max-w-45">
                <p className="text-sm text-secondary font-medium">{qtyOf(p)} article{qtyOf(p) > 1 ? "s" : ""}</p>
            </div>
        ),
    },
    { key: "payment", header: "Paiement", render: (p) => <PaymentCell parcel={p} /> },
    {
        key: "total",
        header: "Total",
        render: (p) => <span className="font-semibold">{formatMoney(p.total, p.currency)}</span>,
    },
    { key: "status", header: "Statut", render: (p) => <ParcelBadge status={p.status} /> },
];

const SHOP_COLUMN = { key: "shop", header: "Boutiques", render: (p) => p.shop?.name ?? "—" };
const COLUMNS_WITH_SHOP = [COLUMNS[0], SHOP_COLUMN, ...COLUMNS.slice(1)];

export default function ParcelList({
    toolbar,
    parcels,
    loading,
    showShop = false,
    selectedId,
    onSelect,
    total,
    page,
    pageSize,
    onPage,
}) {
    return (
        <div>
            {toolbar}
            <div className={loading ? "opacity-60 transition-opacity" : ""}>
                <DataTable
                    columns={showShop ? COLUMNS_WITH_SHOP : COLUMNS}
                    rows={parcels}
                    selectedId={selectedId}
                    onSelect={onSelect}
                    emptyMessage={loading ? "Chargement..." : "Aucune commande ici"}
                    pagination={{ page, total, pageSize, onPage, label: "commandes" }}
                    renderCard={(p) => (
                        <MobileCard
                            title={`#${p.orderNumber}`}
                            subtitle={`${p.customer.name} · ${p.address.city}`}
                            badge={<ParcelBadge status={p.status} />}
                        >
                            {showShop && p.shop && <p className="font-medium">{p.shop.name}</p>}
                            <p>{qtyOf(p)} article{qtyOf(p) > 1 ? "s" : ""} · {formatMoney(p.total, p.currency)}</p>
                            <p className="text-xs text-inactive">{formatDateTime(p.createdAt)}</p>
                            {p.toCollect > 0 && <p className="text-xs font-medium text-orange">À encaisser à la livraison</p>}
                        </MobileCard>
                    )}
                />
            </div>
        </div>
    );
}