import { useCallback, useEffect, useState } from "react";
import { Pencil, Plus, Trash2 } from "lucide-react";
import Button from "@/components/ui/Button";
import DataTable from "@/components/ui/DataTable";
import ConfirmModal from "@/components/ui/ConfirmModal";
import CategoryFormModal from "@/components/categories/CategoryFormModal";
import { iconOf } from "@/constant/categories";
import { createCategory, deleteCategory, listCategories, updateCategory } from "@/services/admin";
import PageHeader from "@/components/ui/PageHeader";
import AlertBanner from "@/components/ui/AlertBanner";

export default function Categories() {
    const [categories, setCategories] = useState(undefined);
    const [error, setError] = useState("");
    const [notice, setNotice] = useState(null);
    const [form, setForm] = useState(null);
    const [toDelete, setToDelete] = useState(null);

    const load = useCallback(async () => {
        try {
            setCategories(await listCategories());
            setError("");
        } catch (err) {
            setError(err.message);
        }
    }, []);

    useEffect(() => {
        load();
    }, [load]);

    const save = async (data) => {
        if (form?.id) await updateCategory(form.id, data);
        else await createCategory(data);
        setNotice({ type: "success", text: form?.id ? "Catégorie modifiée." : "Catégorie créée." });
        setForm(null);
        load();
    };

    const remove = async () => {
        await deleteCategory(toDelete.id);
        setNotice({ type: "success", text: "Catégorie supprimée." });
        setToDelete(null);
        load();
    };

    const columns = [
        { key: "order", header: "Ordre" },
        {
            key: "label",
            header: "Catégorie",
            render: (c) => {
                const Icon = iconOf(c.icon);
                return (
                    <div className="flex items-center gap-3">
                        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-light text-orange">
                            <Icon size={18} />
                        </div>
                        <span className="font-medium">{c.label}</span>
                    </div>
                );
            },
        },
        { key: "slug", header: "Identifiant", render: (c) => <code className="text-xs text-secondary">{c.slug}</code> },
        { key: "productCount", header: "Produits" },
        {
            key: "actions",
            header: "",
            render: (c) => (
                <div className="flex justify-end gap-1">
                    <button
                        onClick={() => setForm(c)}
                        aria-label="Modifier"
                        className="cursor-pointer rounded-lg p-2 text-secondary hover:bg-gray"
                    >
                        <Pencil size={16} />
                    </button>
                    <button
                        onClick={() => setToDelete(c)}
                        disabled={c.productCount > 0}
                        title={c.productCount > 0 ? "Cette catégorie contient des produits" : "Supprimer"}
                        aria-label="Supprimer"
                        className="cursor-pointer rounded-lg p-2 text-badge hover:bg-gray disabled:cursor-not-allowed disabled:opacity-30"
                    >
                        <Trash2 size={16} />
                    </button>
                </div>
            ),
        },
    ];

    const banner = notice ?? (error ? { type: "error", text: error } : null);

    return (
        <>
            <div className="space-y-6">
                <PageHeader
                    title="Catégories"
                    subtitle="Ajoutez et gérez les produits de votre boutique"
                    action={
                        <Button
                            icon={Plus} className="w-full sm:w-auto"
                            children=" Nouvelle catégorie"
                            onClick={() => setForm({})}
                        />
                    }
                />

                <AlertBanner alerts={banner} />

                <DataTable
                    columns={columns}
                    rows={categories ?? []}
                    emptyMessage={categories === undefined ? "Chargement..." : "Aucune catégorie"}
                />
            </div>

            <CategoryFormModal
                open={form !== null}
                category={form?.id ? form : null}
                onClose={() => setForm(null)}
                onSubmit={save}
            />
            <ConfirmModal
                open={!!toDelete}
                title="Supprimer la catégorie ?"
                message={`« ${toDelete?.label} » sera supprimée définitivement.`}
                confirmLabel="Supprimer"
                onClose={() => setToDelete(null)}
                onConfirm={remove}
            />
        </>
    );
}