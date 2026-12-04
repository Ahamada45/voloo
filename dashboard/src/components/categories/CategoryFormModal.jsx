import { useState } from "react";
import Modal from "@/components/ui/Modal";
import Input from "@/components/ui/Input";
import Select from "@/components/ui/Select";
import Button from "@/components/ui/Button";
import { CATEGORY_ICONS } from "@/constant/categories";
import { slugify } from "@/utils/slug";

const ICON_OPTIONS = Object.keys(CATEGORY_ICONS).map((name) => ({ value: name, label: name }));

function CategoryForm({ category, onSubmit, serverError }) {
    const editing = !!category;
    const [form, setForm] = useState(() => ({
        label: category?.label ?? "",
        slug: category?.slug ?? "",
        icon: category?.icon ?? "Package",
        order: String(category?.order ?? 0),
    }));
    const [slugEdited, setSlugEdited] = useState(false);
    const [errors, setErrors] = useState({});

    const clear = (key) => setErrors((e) => ({ ...e, [key]: undefined }));

    const changeLabel = (e) => {
        const label = e.target.value;
        setForm((f) => ({ ...f, label, ...(editing || slugEdited ? {} : { slug: slugify(label) }) }));
        clear("label");
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        const found = {};
        const order = Number(form.order);
        if (form.label.trim().length < 2) found.label = "Le libellé est obligatoire (2 caractères minimum)";
        if (!editing && !/^[a-z0-9-]{2,40}$/.test(form.slug)) {
            found.slug = "Lettres minuscules, chiffres et tirets (2 à 40 caractères)";
        }
        if (!Number.isInteger(order) || order < 0 || order > 1000) found.order = "Nombre entier entre 0 et 1000";
        setErrors(found);
        if (Object.keys(found).length) return;

        onSubmit({ label: form.label.trim(), icon: form.icon, order, ...(!editing && { slug: form.slug }) });
    };

    return (
        <form id="category-form" onSubmit={handleSubmit} noValidate className="space-y-4">
            {serverError && <p className="rounded-lg bg-light px-3 py-2 text-sm text-badge">{serverError}</p>}

            <Input id="cat-label" label="Libellé" placeholder="Mode femme" value={form.label}
                onChange={changeLabel} error={errors.label} />
            <Input
                id="cat-slug"
                label="Identifiant (non modifiable ensuite)"
                value={form.slug}
                disabled={editing}
                onChange={(e) => {
                    setSlugEdited(true);
                    setForm((f) => ({ ...f, slug: e.target.value }));
                    clear("slug");
                }}
                error={errors.slug}
            />

            <Select id="cat-icon" label="Icône" className="w-full" value={form.icon}
                onChange={(icon) => setForm((f) => ({ ...f, icon }))} options={ICON_OPTIONS} />
            <Input id="cat-order" label="Ordre d'affichage" inputMode="numeric" value={form.order}
                onChange={(e) => { setForm((f) => ({ ...f, order: e.target.value })); clear("order"); }}
                error={errors.order} />
        </form>
    );
}

export default function CategoryFormModal({ open, category, onClose, onSubmit }) {
    const [submitting, setSubmitting] = useState(false);
    const [serverError, setServerError] = useState("");

    const submit = async (data) => {
        setSubmitting(true);
        setServerError("");
        try {
            await onSubmit(data);
        } catch (err) {
            setServerError(err.message);
        } finally {
            setSubmitting(false);
        }
    };

    const close = () => {
        setServerError("");
        onClose();
    };

    return (
        <Modal
            open={open}
            onClose={close}
            size="sm"
            title={category ? "Modifier la catégorie" : "Nouvelle catégorie"}
            footer={
                <>
                    <Button
                        variant="outline"
                        children="Annuler"
                        onClick={close}
                    />
                    <Button
                        type="submit"
                        form="category-form"
                        children={category ? " Mettre à jour " : "Créer"}
                        loading={submitting}
                    />
                </>
            }
        >
            <CategoryForm category={category} onSubmit={submit} serverError={serverError} />
        </Modal>
    );
}