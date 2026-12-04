import { useState } from "react";
import { CalendarDays, Check, MapPin, Pause, Star, Truck, X } from "lucide-react";
import { Avatar, StatusBadge, TypeBadge } from "./Badges";

const ACTIONS = {
    pending: [
        { label: "Approuver", status: "active", icon: Check, className: "bg-green text-white" },
        { label: "Rejeter la demande", status: "rejected", icon: X, className: "bg-badge text-white" },
    ],
    active: [{ label: "Suspendre le vendeur", status: "suspended", icon: Pause, className: "bg-badge text-white" }],
    suspended: [{ label: "Réactiver le vendeur", status: "active", icon: Check, className: "bg-green text-white" }],
    rejected: [{ label: "Remettre en attente", status: "pending", icon: Check, className: "bg-orange text-white" }],
};

const fmt = (d) => new Date(d).toLocaleDateString("fr-FR");

function Row({ icon: Icon, label, children }) {
    return (
        <div className="flex items-center gap-2 text-sm">
            <Icon size={16} className="shrink-0 text-inactive" />
            <span className="text-secondary">{label} :</span>
            <span className="font-medium">{children}</span>
        </div>
    );
}

export default function VendorDetails({ vendor, onStatus, onClose }) {
    const [busy, setBusy] = useState(false);

    if (!vendor) {
        return <p className="p-6 text-center text-sm text-inactive">Sélectionnez un vendeur</p>;
    }

    const run = async (status) => {
        setBusy(true);
        try {
            await onStatus(vendor.id, status);
        } finally {
            setBusy(false);
        }
    };

    const countries = new Set(vendor.zones.flatMap((z) => z.countries)).size;
    const { average = 0, count = 0 } = vendor.rating ?? {};

    return (
        <div className="p-5">
            <div className="flex items-center justify-between">
                <h3 className="text-lg font-bold">Détails du vendeur</h3>
                <StatusBadge status={vendor.status} />
                {onClose && (
                    <button onClick={onClose} aria-label="Fermer" className="cursor-pointer rounded-lg p-1 hover:bg-gray">
                        <X size={22} />
                    </button>
                )}
            </div>

            <div className="mt-5 flex items-center gap-3">
                <Avatar name={vendor.name} className="h-14 w-14 text-lg rounded-full" />
                <div className="min-w-0">
                    <p className="font-bold">{vendor.name}</p>
                    <p className="truncate text-sm text-secondary">{vendor.email}</p>
                    <p className="text-sm text-secondary mb-2">{vendor.phone}</p>
                    <StatusBadge status={vendor.status} />
                </div>
            </div>
            {vendor.description && <p className="mt-1 text-sm text-secondary">{vendor.description}</p>}

            <div className="mt-5 radius border border-border relative">
                <img
                    src="https://comores-en-ligne.fr/_next/image?url=%2F_next%2Fstatic%2Fmedia%2Fhome00.13o5mwpeo_jv6.webp&w=3840&q=75"
                    alt="Boutique"
                    className="radiusImg"
                />
                <Avatar name={vendor.name} className="h-10 w-12 text-lg radiusImg bg-white absolute left-4 bottom-0" />
            </div>
            <div className="mt-5 space-y-3">
                <Row icon={MapPin} label="Pays">{vendor.country}</Row>
                <div className="flex items-center gap-2 text-sm">
                    <span className="w-4" />
                    <span className="text-secondary">Type :</span>
                    <TypeBadge type={vendor.type} />
                </div>
                <Row icon={Truck} label="Livraison">{countries} pays desservis</Row>
                <Row icon={Star} label="Note">{count > 0 ? `${average.toFixed(1)} (${count} avis)` : "Pas encore de note"}</Row>
                <Row icon={CalendarDays} label="Créée le">{fmt(vendor.createdAt)}</Row>
                {vendor.statusReason && (
                    <p className="mt-4 rounded-lg bg-light px-3 py-2 text-sm text-badge">Motif : {vendor.statusReason}</p>
                )}
            </div>
            <div className="mt-6 space-y-2">
                {ACTIONS[vendor.status]?.map(({ label, status, icon: Icon, className }) => (
                    <button
                        key={status}
                        disabled={busy}
                        onClick={() => run(status)}
                        className={`flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl py-2.5 text-sm font-semibold hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60 ${className}`}
                    >
                        <Icon size={16} /> {label}
                    </button>
                ))}
            </div>
        </div>
    );
}