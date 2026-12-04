import { useLocation, useNavigate } from "react-router-dom";
import { Plus } from "lucide-react";
import Button from "@/components/ui/Button";
import FilterBar from "@/components/ui/FilterBar";
import Input from "@/components/ui/Input";
import Select from "@/components/ui/Select";
import ProductList from "@/components/products/ProductList";
import { MY_PRODUCT_FILTERS, PAGE_SIZE } from "@/constant/products";
import { useApiList } from "@/hooks/useApiList";
import { useCategoryNames } from "@/hooks/useCategoryNames";
import { useMyShop } from "@/hooks/useMyShop";
import { listMyProducts } from "@/services/vendor";
import CardGrid from "@/components/ui/CardGrid";
import { MES_PRODUCT_STATS } from "@/constant/status";
import PageHeader from "@/components/ui/PageHeader";
import AlertBanner from "@/components/ui/AlertBanner";

export default function MesProduits() {
    const navigate = useNavigate();
    const location = useLocation();
    const list = useApiList(listMyProducts, { pageSize: PAGE_SIZE, initialFilters: { status: "all" } });
    const categoryNames = useCategoryNames();
    const { shop } = useMyShop();

    const counts = list.data?.counts ?? {};
    const notice = location.state?.notice ?? null;
    const notReady = shop && shop.setup && (!shop.setup.zones || !shop.setup.payments);
    const banner = notice ?? (list.error ? { type: "error", text: list.error } : null);

    return (
        <div className="space-y-6">
            <PageHeader
                title="Mes produits"
                subtitle="Ajoutez et gérez les produits de votre boutique"
                action={
                    <Button
                        icon={Plus} className="w-full sm:w-auto"
                        children=" Ajouter un produit"
                        onClick={() => navigate("/produits/nouveau")}
                    />
                }
            />
            <AlertBanner alerts={banner} />
            {notReady && (
                <div className="rounded-xl bg-warning/15 px-4 py-3 text-sm text-dark">
                    Pour soumettre vos produits, configurez la livraison et les paiements de votre boutique dans l'application
                    Voloo (Compte → Ma boutique).
                </div>
            )}

            <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
                {MES_PRODUCT_STATS.map(({ status, label, icon, tone }) => (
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

            <ProductList
                toolbar={
                    <FilterBar>
                        <Input
                            value={list.search}
                            onChange={(e) => list.setSearch(e.target.value)}
                            placeholder="Rechercher un produit..."
                        />
                        <Select
                            value={list.filters.status}
                            onChange={(v) => list.setFilter("status", v)}
                            options={MY_PRODUCT_FILTERS}
                        />
                    </FilterBar>
                }
                products={list.items}
                categoryNames={categoryNames}
                showShop={false}
                loading={list.loading}
                onSelect={(p) => navigate(`/produits/${p.id}/modifier`)}
                total={list.total}
                page={list.page}
                pageSize={list.pageSize}
                onPage={list.setPage}
            />
        </div>
    );
}