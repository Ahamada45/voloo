import { useState } from "react";
import { Plus } from "lucide-react";
import { PAGE_SIZE, STATUS_OPTIONS } from "@/constant/vendors";
import { createVendor, listShops, setShopStatus } from "@/services/admin";
import { useApiList } from "@/hooks/useApiList";
import { useModal } from "@/hooks/useModal";
import FilterBar from "@/components/ui/FilterBar";
import Select from "@/components/ui/Select";
import Input from "@/components/ui/Input";
import Button from "@/components/ui/Button";
import VendorList from "@/components/vendors/VendorList";
import VendorDetails from "@/components/vendors/VendorDetails";
import VendorFormModal from "@/components/vendors/VendorFormModal";
import ReasonModal from "@/components/vendors/ReasonModal";
import { CARD } from "@/constant/styles";
import CardGrid from "@/components/ui/CardGrid";
import { VENDOR_STATS } from "@/constant/status";
import PageHeader from "@/components/ui/PageHeader";
import AlertBanner from "@/components/ui/AlertBanner";


export default function Vendeurs() {
    const list = useApiList(listShops, { pageSize: PAGE_SIZE, initialFilters: { status: "all" } });
    const [selected, setSelected] = useState(null);
    const [drawerOpen, setDrawerOpen] = useState(false);
    const [notice, setNotice] = useState(null);
    const [reasonFor, setReasonFor] = useState(null);
    const modal = useModal();

    const current = selected ?? list.items[0] ?? null;

    const select = (v) => {
        setSelected(v);
        setDrawerOpen(true);
    };

    const updateStatus = async (id, status, reason) => {
        try {
            setSelected(await setShopStatus(id, status, reason));
            setNotice(null);
            list.reload();
        } catch (err) {
            setNotice({ type: "error", text: err.message });
        } finally {
            setReasonFor(null);
        }
    };

    // Rejeter ou suspendre : on demande d'abord le motif
    const requestStatus = (id, status) => {
        if (status === "rejected" || status === "suspended") {
            setReasonFor({ id, status });
            return Promise.resolve();
        }
        return updateStatus(id, status);
    };

    const addVendor = async (data) => {
        await createVendor(data);
        modal.hide();
        setNotice({
            type: "success",
            text: "Compte vendeur créé. Il apparaîtra dans la liste dès qu'il aura créé sa boutique.",
        });
    };

    const counts = list.data?.counts ?? {};
    const banner = notice ?? (list.error ? { type: "error", text: list.error } : null);

    return (
        <>
            <div className="space-y-6">
                <PageHeader
                    title="Gestion des vendeurs"
                    subtitle="Supervisez et gérez les vendeurs de la plateforme Voloo"
                    action={
                        <Button
                            icon={Plus} className="w-full sm:w-auto"
                            children="Nouveau vendeur"
                            onClick={modal.show}
                        />
                    }
                />

                <AlertBanner alerts={banner} />

                <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
                    {VENDOR_STATS.map(({ key, label, icon, tone }) => (
                        <CardGrid
                            key={key}
                            count={counts[key]}
                            label={label}
                            icon={icon}
                            trend={true}
                            tone={tone}
                        />
                    ))}

                </div>
                <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_340px]">
                    <VendorList
                        toolbar={
                            <FilterBar>
                                <Input
                                    value={list.search}
                                    onChange={(e) => list.setSearch(e.target.value)}
                                    placeholder="Rechercher par vendeur, email ou boutique..."
                                />
                                <Select
                                    value={list.filters.status}
                                    onChange={(v) => list.setFilter("status", v)}
                                    options={STATUS_OPTIONS}
                                />
                            </FilterBar>
                        }
                        vendors={list.items}
                        loading={list.loading}
                        selectedId={current?.id}
                        onSelect={select}
                        total={list.total}
                        page={list.page}
                        pageSize={list.pageSize}
                        onPage={list.setPage}
                    />

                    <aside className="hidden xl:block">
                        <div className={`sticky top-24 ${CARD}`}>
                            <VendorDetails vendor={current} onStatus={requestStatus} />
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
                        <VendorDetails vendor={current} onStatus={requestStatus} onClose={() => setDrawerOpen(false)} />
                    </div>
                </div>
            </div>

            <VendorFormModal open={modal.open} onClose={modal.hide} onSubmit={addVendor} />
            <ReasonModal target={reasonFor} onClose={() => setReasonFor(null)} onConfirm={updateStatus} />
        </>
    );
}