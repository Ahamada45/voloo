import { useEffect, useState } from "react";
import { ORDER_FILTERS, PAGE_SIZE } from "@/constant/orders";
import { ROLES } from "@/constant/roles";
import { CARD } from "@/constant/styles";
import { listAdminParcels } from "@/services/admin";
import { advanceParcel, cancelParcel, listParcels } from "@/services/vendor";
import { useApiList } from "@/hooks/useApiList";
import { useAuth } from "@/hooks/useAuth";
import { formatMoney } from "@/utils/money";
import FilterBar from "@/components/ui/FilterBar";
import Select from "@/components/ui/Select";
import Input from "@/components/ui/Input";
import ConfirmModal from "@/components/ui/ConfirmModal";
import ReasonDialog from "@/components/ui/ReasonDialog";
import ParcelList from "@/components/orders/ParcelList";
import ParcelDetails from "@/components/orders/ParcelDetails";
import TrackingModal from "@/components/orders/TrackingModal";
import CardGrid from "@/components/ui/CardGrid";
import { ORDER_STATS } from "@/constant/status";
import PageHeader from "@/components/ui/PageHeader";
import AlertBanner from "@/components/ui/AlertBanner";
import { assignCourier, listCouriers } from "@/services/vendor";


export default function Commandes() {
    const { user } = useAuth();
    const isAdmin = user.role === ROLES.ADMIN;

    const list = useApiList(isAdmin ? listAdminParcels : listParcels, {
        pageSize: PAGE_SIZE,
        initialFilters: { status: isAdmin ? "all" : "confirmed" },
    });
    const [selected, setSelected] = useState(null);
    const [drawerOpen, setDrawerOpen] = useState(false);
    const [notice, setNotice] = useState(null);
    const [dialog, setDialog] = useState(null);
    const [couriers, setCouriers] = useState([]);

    const current = selected ?? list.items[0] ?? null;
    const counts = list.data?.counts ?? {};
    const banner = notice ?? (list.error ? { type: "error", text: list.error } : null);

    const select = (p) => {
        setSelected(p);
        setDrawerOpen(true);
    };

    const setStatus = (value) => {
        setSelected(null);
        list.setFilter("status", value);
    };

    const done = (updated, text) => {
        setSelected(updated);
        setNotice({ type: "success", text });
        setDialog(null);
        list.reload();
    };

    const startPreparation = async (parcel) => {
        try {
            done(await advanceParcel(parcel.id, "preparing"), "Préparation commencée.");
        } catch (err) {
            setNotice({ type: "error", text: err.message });
        }
    };

    const onAction = (type, parcel) => {
        if (type === "start") startPreparation(parcel);
        else setDialog({ type, parcel });
    };

    const ship = async (tracking) =>
        done(await advanceParcel(dialog.parcel.id, "shipped", tracking), "Colis marqué comme expédié.");
    const deliver = async () => done(await advanceParcel(dialog.parcel.id, "delivered"), "Colis marqué comme livré.");
    const cancel = async (reason) => done(await cancelParcel(dialog.parcel.id, reason), "Colis annulé.");

    useEffect(() => {
        if (isAdmin) return;
        let alive = true;
        listCouriers()
            .then((res) => alive && setCouriers(res.couriers))
            .catch(() => { });
        // listCouriers()
        //     .then(({ couriers: list }) => alive && setCouriers(list))
        //     .catch(() => { });
        return () => {
            alive = false;
        };
    }, [isAdmin]);

    const assign = async (parcel, courierId) => {
        try {
            done(await assignCourier(parcel.id, courierId || null), courierId ? "Livreur attribué." : "Livreur retiré du colis.");
        } catch (err) {
            setNotice({ type: "error", text: err.message });
        }
    };

    return (
        <>
            <div className="space-y-6">
                <PageHeader
                    title={isAdmin ? "Commandes de la plateforme" : "Commandes"}
                    subtitle={isAdmin
                        ? "Supervisez les colis de toutes les boutiques"
                        : "Suivez et traitez les colis de votre boutique"
                    }
                />

                <AlertBanner alerts={banner} />

                <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
                    {ORDER_STATS.map(({ status, label, icon, tone }) => (
                        <CardGrid
                            key={status}
                            count={counts[status]}
                            label={label}
                            icon={icon}
                            tone={tone}
                            trend={true}
                            active={list.filters.status === status}
                            onClick={() => setStatus(status)}
                        // chart={<span>Partie graphique</span>}
                        />
                    ))}
                </div>

                <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_360px]">
                    <ParcelList
                        toolbar={
                            <FilterBar>
                                <Input
                                    value={list.search}
                                    onChange={(e) => {
                                        setSelected(null);
                                        list.setSearch(e.target.value);
                                    }}
                                    placeholder={
                                        isAdmin
                                            ? "Rechercher par n° de commande, client ou boutique..."
                                            : "Rechercher par n° de commande ou client..."
                                    }
                                />
                                <Select value={list.filters.status} onChange={setStatus} options={ORDER_FILTERS} />
                            </FilterBar>
                        }
                        parcels={list.items}
                        loading={list.loading}
                        showShop={isAdmin}
                        selectedId={current?.id}
                        onSelect={select}
                        total={list.total}
                        page={list.page}
                        pageSize={list.pageSize}
                        onPage={list.setPage}
                    />

                    <aside className="hidden xl:block">
                        <div className={`sticky top-24 ${CARD}`}>
                            <ParcelDetails
                                parcel={current}
                                onAction={onAction}
                                readOnly={isAdmin}
                                couriers={couriers}
                                onAssign={assign}
                                onClose={() => setDrawerOpen(false)}
                            />
                        </div>
                    </aside>
                </div>

                <div className={`fixed inset-0 z-50 xl:hidden ${drawerOpen ? "" : "pointer-events-none"}`}>
                    <div
                        onClick={() => setDrawerOpen(false)}
                        className={`absolute inset-0 bg-dark/50 transition-opacity ${drawerOpen ? "opacity-100" : "opacity-0"}`}
                    />
                    <div
                        className={`absolute inset-y-0 right-0 w-full max-w-sm overflow-y-auto bg-white transition-transform ${drawerOpen ? "translate-x-0" : "translate-x-full"
                            }`}
                    >
                        <ParcelDetails
                            parcel={current}
                            onAction={onAction}
                            readOnly={isAdmin}
                            onClose={() => setDrawerOpen(false)}
                        />
                    </div>
                </div>
            </div>

            {!isAdmin && (
                <>
                    <TrackingModal open={dialog?.type === "ship"} onClose={() => setDialog(null)} onSubmit={ship} />
                    <ConfirmModal
                        open={dialog?.type === "deliver"}
                        title="Confirmer la livraison ?"
                        message={
                            dialog?.parcel?.toCollect > 0
                                ? `Vous confirmez avoir remis le colis et encaissé ${formatMoney(dialog.parcel.toCollect, dialog.parcel.currency)}.`
                                : "Vous confirmez que le colis a été remis au client."
                        }
                        confirmLabel="Oui, livré"
                        onClose={() => setDialog(null)}
                        onConfirm={deliver}
                    />
                    <ReasonDialog
                        open={dialog?.type === "cancel"}
                        title="Annuler le colis"
                        description="Le stock sera remis en vente et le client sera informé."
                        confirmLabel="Annuler le colis"
                        onClose={() => setDialog(null)}
                        onConfirm={cancel}
                    />
                </>
            )}
        </>
    );
}