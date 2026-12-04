import { MapPin, Package, Phone, X } from "lucide-react";
import { ParcelBadge } from "@/components/orders/Badges";
import { ORDER_STATUS, PAYMENT_LABELS } from "@/constant/orders";
import { countryName } from "@/utils/countries";
import { formatDateTime } from "@/utils/date";
import { formatMoney } from "@/utils/money";
import { BORDER } from "@/constant/styles";
import Button from "@/components/ui/Button";
import Select from "@/components/ui/Select";

const NEXT = {
    confirmed: { label: "Commencer la préparation", action: "start" },
    preparing: { label: "Marquer comme expédié", action: "ship" },
    shipped: { label: "Marquer comme livré", action: "deliver" },
};
const CANCELLABLE = ["confirmed", "preparing"];


const HINTS = {
    confirmed: "Nouvelle commande à préparer.",
    preparing: "Préparez le colis, puis marquez-le comme expédié avec son numéro de suivi.",
    shipped: "Le colis est en route vers le client.",
    delivered: "Colis livré.",
    cancelled: "Colis annulé.",
    returned: "Colis retourné.",
};

function Section({ title, children }) {
    return (
        <div className="mt-4">
            <h4 className="mb-2 text-sm font-medium uppercase text-secondary">{title}</h4>
            <div className="space-y-2 text-sm">{children}</div>
        </div>
    );
}

function Line({ label, children, strong }) {
    return (
        <div className={`flex justify-between gap-3 ${strong ? "font-semibold" : "text-secondary"}`}>
            <span>{label}</span>
            <span className="text-right">{children}</span>
        </div>
    );
}

export default function ParcelDetails({ parcel, onAction, onClose, readOnly = false, couriers = [], onAssign }) {
    if (!parcel) {
        return <p className="p-6 text-center text-sm text-inactive">Sélectionnez une commande</p>;
    }

    // Colis confié à un livreur : c'est lui qui le marque en route, puis livré avec le code du client
    const withCourier = !!parcel.courier && ["preparing", "shipped"].includes(parcel.status);
    const next = withCourier ? null : NEXT[parcel.status];

    const courier = couriers.find((c) => c.id === parcel.courier);
    const canAssign = !readOnly && ["confirmed", "preparing"].includes(parcel.status);
    const showCourier = canAssign || !!parcel.courier;

    const a = parcel.address;
    const country = countryName(a.country);
    const mapUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${a.street}, ${a.city}, ${country}`)}`;
    const qty = parcel.items.reduce((n, i) => n + i.quantity, 0);
    const money = (v) => formatMoney(v, parcel.currency);

    return (
        <div className="p-5">
            <div className="flex items-center justify-between">
                <h3 className="text-lg font-bold">Détails du colis</h3>
                <ParcelBadge status={parcel.status} />
                {onClose && (
                    <button onClick={onClose} aria-label="Fermer" className="pointer rounded-lg p-1 hover:bg-gray">
                        <X size={22} />
                    </button>
                )}
            </div>

            {/* NUMERO COMMANDER */}
            <div className={`mt-3 ${BORDER}`}>
                <p className="font-bold">#{parcel.orderNumber}</p>
                <p className="text-xs text-inactive">{formatDateTime(parcel.createdAt)}</p>
                {parcel.shop && <p className="text-sm font-medium">Boutique : {parcel.shop.name}</p>}
                <p className="text-sm text-secondary">{HINTS[parcel.status]}</p>
                {parcel.tracking && (
                    <p className="text-sm font-medium">
                        Suivi : {parcel.tracking.carrier} · {parcel.tracking.number}
                    </p>
                )}
            </div>

            {/* CLIENT COMMANDER */}
            <Section title="Client">
                <div className={`${BORDER}`}>
                    <p className="font-medium mb-1.5 uppercase">{parcel.customer.name}</p>
                    <a href={`tel:${parcel.customer.phone}`} className="flex items-center gap-2 text-orange hover:underline mb-1.5">
                        <Phone size={16} /> {parcel.customer.phone}
                    </a>
                    <div className="flex  gap-2 text-secondary">
                        <MapPin size={16} className="mt-0.5 shrink-0" />
                        <p>
                            {a.street}{a.postal ? `, ${a.postal}` : ""}<br />
                            {a.city}, {country}{" "}
                            <a href={mapUrl} target="_blank" rel="noreferrer" className="text-orange hover:underline">
                                Voir sur la carte
                            </a>
                        </p>
                    </div>
                </div>
            </Section>

            {/* LIVREUR DE COLIS */}
            {showCourier && (
                <Section title="Livreur de colis">
                    <div className={`${BORDER}`}>
                        {parcel.courier && (
                            <div>
                                {courier ? (
                                    <>
                                        <p className="font-medium mb-1.5 uppercase">{courier.name}</p>
                                        <a href={`tel:${courier.phone}`} className="flex items-center gap-2 text-orange hover:underline mb-1.5">
                                            <Phone size={16} /> {courier.phone}
                                        </a>
                                    </>
                                ) : (
                                    <p className="text-secondary">Livreur attribué</p>
                                )}
                            </div>
                        )}

                        {canAssign &&
                            (couriers.length === 0 ? (
                                <p className="text-secondary">
                                    Invitez des livreurs depuis la page « Livreurs » pour leur confier des colis.
                                </p>
                            ) : (
                                <Select
                                    id="parcel-courier"
                                    className="w-full"
                                    value={parcel.courier ?? ""}
                                    onChange={(value) => onAssign(parcel, value)}
                                    options={[
                                        { value: "", label: "Aucun (transporteur externe)" },
                                        ...couriers.map((c) => ({ value: c.id, label: c.name })),
                                    ]}
                                />
                            ))}

                        {withCourier && (
                            <p className="text-xs text-inactive">
                                {parcel.status === "preparing"
                                    ? "Le livreur marquera lui-même le colis en route depuis l'application."
                                    : "Le livreur confirmera la livraison en scannant le code du client."}
                            </p>
                        )}
                    </div>
                </Section>
            )}

            {/* LES ARTICLES */}
            <Section title={`Articles (${qty})`}>
                {parcel.items.map((i, idx) => (
                    <div key={`${i.productId}-${idx}`} className={`flex items-center gap-3 ${BORDER}`}>
                        {i.image ? (
                            <img src={i.image} alt="" className="h-12 w-12 shrink-0 rounded-lg bg-gray object-cover" />
                        ) : (
                            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-gray text-muted">
                                <Package size={18} />
                            </div>
                        )}
                        <div className="min-w-0">
                            <p className="truncate font-medium">{i.name}</p>
                            {(i.variant?.color || i.variant?.size) && (
                                <p className="text-xs text-inactive">
                                    {[i.variant.color, i.variant.size].filter(Boolean).join(" · ")}
                                </p>
                            )}
                            <p className="text-xs text-secondary">{i.quantity} × {money(i.prix)}</p>
                        </div>
                    </div>
                ))}
            </Section>

            {/* PAIEMENT */}
            <Section title="Paiement">
                <div className={`${BORDER}`}>
                    <p className="text-secondary">
                        {PAYMENT_LABELS[parcel.payment] ?? parcel.payment} · {parcel.paid ? "Payé" : "Non payé"}
                    </p>
                    {parcel.toCollect > 0 && (
                        <p className="font-semibold text-orange">À encaisser à la livraison : {money(parcel.toCollect)}</p>
                    )}
                    <div className="border-t border-gray-200 my-2" />
                    <div>
                        <Line label="Sous-total">{money(parcel.subtotal)}</Line>
                        <Line label="Livraison">{parcel.shipping > 0 ? money(parcel.shipping) : "Gratuite"}</Line>
                        <Line label="Total" strong>{money(parcel.total)}</Line>
                    </div>
                </div>
            </Section>

            {/* HISTORIQUE */}
            <Section title="Historique">
                <div className={`${BORDER}`}>
                    {[...parcel.history].reverse().map((h, idx) => (
                        <Line key={`${h.status}-${idx}`} label={ORDER_STATUS[h.status]?.label ?? h.status}>
                            {formatDateTime(h.at)}
                        </Line>
                    ))}
                </div>
            </Section>

            {/* BUTTON */}
            {!readOnly && (
                <div className="mt-6 space-y-2">
                    {next && (
                        <Button
                            children={next.label}
                            onClick={() => onAction(next.action, parcel)}
                            className="w-full"
                        />
                    )}
                    {CANCELLABLE.includes(parcel.status) && (
                        <Button
                            children="Annuler le colis"
                            onClick={() => onAction("cancel", parcel)}
                            variant="outline"
                            className="w-full"
                        />
                    )}
                </div>
            )}
        </div>
    );
}