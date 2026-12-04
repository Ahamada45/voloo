import { useState } from "react";
import { PAGE_SIZE, PRODUCT_FILTERS } from "@/constant/products";
import { CARD } from "@/constant/styles";
import { listAdminProducts, setProductStatus } from "@/services/admin";
import { useApiList } from "@/hooks/useApiList";
import { useCategoryNames } from "@/hooks/useCategoryNames";
import FilterBar from "@/components/ui/FilterBar";
import Select from "@/components/ui/Select";
import Input from "@/components/ui/Input";
import ReasonDialog from "@/components/ui/ReasonDialog";
import ProductList from "@/components/products/ProductList";
import ProductDetails from "@/components/products/ProductDetails";
import { PRODUCT_STATS } from "@/constant/status";
import CardGrid from "@/components/ui/CardGrid";
import PageHeader from "@/components/ui/PageHeader";
import AlertBanner from "@/components/ui/AlertBanner";

export default function ProduitsAdmin() {
    const list = useApiList(listAdminProducts, { pageSize: PAGE_SIZE, initialFilters: { status: "pending" } });
    const categoryNames = useCategoryNames();
    const [selected, setSelected] = useState(null);
    const [drawerOpen, setDrawerOpen] = useState(false);
    const [notice, setNotice] = useState(null);
    const [rejecting, setRejecting] = useState(null);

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

    const done = (text) => {
        setSelected(null);
        setRejecting(null);
        setDrawerOpen(false);
        setNotice({ type: "success", text });
        list.reload();
    };

    const approve = async (product) => {
        try {
            await setProductStatus(product.id, "published");
            done("Produit publié.");
        } catch (err) {
            setNotice({ type: "error", text: err.message });
        }
    };

    const reject = async (reason) => {
        await setProductStatus(rejecting.id, "rejected", reason);
        done(rejecting.status === "published" ? "Produit retiré de la vente." : "Produit refusé.");
    };

    return (
        <>
            <div className="space-y-6">
                <PageHeader
                    title="Produits"
                    subtitle="Validez les produits soumis par les vendeurs"
                />

                <AlertBanner alerts={banner} />
                
                <div className="grid grid-cols-2 gap-3 lg:grid-cols-3">
                    {PRODUCT_STATS.map(({ status, label, icon, tone }) => (
                        <CardGrid
                            key={status}
                            count={counts[status]}
                            label={label}
                            icon={icon}
                            tone={tone}
                            trend={true}
                        // chart={<span>Partie graphique</span>}
                        />
                    ))}
                </div>

                <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_380px]">
                    <ProductList
                        toolbar={
                            <FilterBar>
                                <Input
                                    value={list.search}
                                    onChange={(e) => {
                                        setSelected(null);
                                        list.setSearch(e.target.value);
                                    }}
                                    placeholder="Rechercher un produit..."
                                />
                                <Select value={list.filters.status} onChange={setStatus} options={PRODUCT_FILTERS} />
                            </FilterBar>
                        }
                        products={list.items}
                        categoryNames={categoryNames}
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
                            <ProductDetails
                                product={current}
                                categoryNames={categoryNames}
                                onApprove={approve}
                                onReject={setRejecting}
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
                        <ProductDetails
                            product={current}
                            categoryNames={categoryNames}
                            onApprove={approve}
                            onReject={setRejecting}
                            onClose={() => setDrawerOpen(false)}
                        />
                    </div>
                </div>
            </div>

            <ReasonDialog
                open={!!rejecting}
                title={rejecting?.status === "published" ? "Retirer de la vente" : "Refuser le produit"}
                description="Le vendeur verra ce motif et pourra corriger son produit."
                confirmLabel="Confirmer"
                onClose={() => setRejecting(null)}
                onConfirm={reject}
            />
        </>
    );
}