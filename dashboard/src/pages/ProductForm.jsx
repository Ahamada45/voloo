import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, Loader2 } from "lucide-react";
import Button from "@/components/ui/Button";
import ConfirmModal from "@/components/ui/ConfirmModal";
import Input from "@/components/ui/Input";
import Select from "@/components/ui/Select";
import Textarea from "@/components/ui/Textarea";
import ImageListEditor from "@/components/products/ImageListEditor";
import VariantsEditor from "@/components/products/VariantsEditor";
import { CARD } from "@/constant/styles";
import { useCategoryOptions } from "@/hooks/useCategoryOptions";
import { useMyShop } from "@/hooks/useMyShop";
import { archiveProduct, createProduct, getMyProduct, submitProduct, updateProduct } from "@/services/vendor";
import { errorDetails } from "@/utils/errors";
import { currencyDecimals } from "@/utils/money";
import { slugify } from "@/utils/slug";
import { newVariant } from "@/utils/variants";

const num = (v) => (String(v).trim() === "" ? NaN : Number(String(v).replace(",", ".")));

const fromProduct = (p) => ({
    name: p.name,
    category: p.categoryId ?? "",
    description: p.description ?? "",
    prix: String(p.prix),
    prixold: p.prixold != null ? String(p.prixold) : "",
    stock: String(p.stock ?? 0),
    images: p.images ?? [],
    hasVariants: (p.variants?.length ?? 0) > 0,
    variants: (p.variants ?? []).map((v) => ({
        ...newVariant(),
        key: v.id,
        colorLabel: v.color?.label ?? "",
        colorHex: v.color?.hex ?? "#000000",
        size: v.size ?? "",
        stock: String(v.stock),
        image: v.color?.image ?? "",
    })),
});

const EMPTY = {
    name: "", category: "", description: "", prix: "", prixold: "", stock: "0",
    images: [], hasVariants: false, variants: [],
};

function validate(f, decimals, currency) {
    const e = { rows: {} };
    const prix = num(f.prix);
    const old = f.prixold.trim() === "" ? null : num(f.prixold);
    const whole = `En ${currency}, les prix sont des nombres entiers`;

    if (f.name.trim().length < 2) e.name = "Le nom est obligatoire (2 caractères minimum)";
    if (!f.category) e.category = "Choisissez une catégorie";
    if (!(prix > 0)) e.prix = "Indiquez un prix supérieur à 0";
    else if (decimals === 0 && !Number.isInteger(prix)) e.prix = whole;
    if (old !== null) {
        if (!(old > prix)) e.prixold = "Le prix barré doit être supérieur au prix";
        else if (decimals === 0 && !Number.isInteger(old)) e.prixold = whole;
    }

    if (f.hasVariants) {
        if (f.variants.length === 0) e.variants = "Ajoutez au moins une variante, ou décochez l'option.";
        const seen = new Set();
        f.variants.forEach((v) => {
            const stock = num(v.stock);
            const signature = `${v.colorLabel.trim().toLowerCase()}|${v.size.trim().toLowerCase()}`;
            if (!v.colorLabel.trim() && !v.size.trim()) e.rows[v.id] = "Indiquez une couleur ou une taille";
            else if (seen.has(signature)) e.rows[v.id] = "Cette variante existe déjà";
            else if (!Number.isInteger(stock) || stock < 0) e.rows[v.id] = "Stock invalide";
            seen.add(signature);
        });
    } else {
        const stock = num(f.stock);
        if (!Number.isInteger(stock) || stock < 0 || stock > 100000) e.stock = "Nombre entier entre 0 et 100000";
    }
    return e;
}

const hasErrors = (e) => Object.entries(e).some(([k, v]) => (k === "rows" ? Object.keys(v).length > 0 : !!v));

function buildPayload(f) {
    const used = new Set(f.hasVariants ? f.variants.filter((v) => v.key).map((v) => v.key) : []);
    const variants = f.hasVariants
        ? f.variants.map((v, i) => {
            let key = v.key;
            if (!key) {
                const base = slugify([v.colorLabel, v.size].filter(Boolean).join("-")).slice(0, 36) || `v${i + 1}`;
                key = base;
                for (let n = 2; used.has(key); n++) key = `${base}-${n}`;
                used.add(key);
            }
            return {
                key,
                ...(v.colorLabel.trim() && {
                    color: { label: v.colorLabel.trim(), hex: v.colorHex, ...(v.image && { image: v.image }) },
                }),
                ...(v.size.trim() && { size: v.size.trim() }),
                stock: num(v.stock),
            };
        })
        : [];

    return {
        category: f.category,
        name: f.name.trim(),
        description: f.description.trim(),
        prix: num(f.prix),
        prixold: f.prixold.trim() === "" ? null : num(f.prixold),
        images: f.images,
        stock: f.hasVariants ? 0 : num(f.stock),
        variants,
    };
}

function Section({ title, children }) {
    return (
        <section className={`space-y-4 p-5 ${CARD}`}>
            <h3 className="font-semibold">{title}</h3>
            {children}
        </section>
    );
}

function ProductForm({ shop, product }) {
    const navigate = useNavigate();
    const location = useLocation();
    const categories = useCategoryOptions();
    const currency = shop.currency;
    const decimals = currencyDecimals(currency);

    const [form, setForm] = useState(() => (product ? fromProduct(product) : EMPTY));
    const [errors, setErrors] = useState({ rows: {} });
    const [banner, setBanner] = useState(location.state?.notice ?? null);
    const [saving, setSaving] = useState(null);
    const [archiving, setArchiving] = useState(false);

    const editing = !!product;
    const status = product?.status;
    const live = status === "published" || status === "pending";

    const set = (key) => (value) => {
        setForm((f) => ({ ...f, [key]: value }));
        setErrors((e) => ({ ...e, [key]: undefined }));
    };
    const onInput = (key) => (e) => set(key)(e.target.value);

    const save = async (submit) => {
        const found = validate(form, decimals, currency);
        setErrors(found);
        if (hasErrors(found)) {
            setBanner({ type: "error", text: "Corrigez les champs signalés." });
            return;
        }

        setSaving(submit ? "submit" : "draft");
        setBanner(null);
        let saved;
        try {
            const payload = buildPayload(form);
            saved = editing ? await updateProduct(product.id, payload) : await createProduct(payload);
        } catch (err) {
            setBanner({ type: "error", text: err.message, details: errorDetails(err) });
            setSaving(null);
            return;
        }

        if (submit) {
            try {
                await submitProduct(saved.id);
            } catch (err) {
                navigate(`/produits/${saved.id}/modifier`, {
                    replace: true,
                    state: { notice: { type: "error", text: `Produit enregistré, mais non soumis : ${err.message}` } },
                });
                return;
            }
        }

        navigate("/produits", {
            state: {
                notice: {
                    type: "success",
                    text: submit
                        ? "Produit soumis : il sera publié après validation."
                        : live
                            ? "Modifications enregistrées : le produit sera revalidé avant d'être de nouveau en vente."
                            : "Brouillon enregistré.",
                },
            },
        });
    };

    const archive = async () => {
        await archiveProduct(product.id);
        navigate("/produits", { state: { notice: { type: "success", text: "Produit archivé." } } });
    };

    return (
        <div className="mx-auto max-w-4xl space-y-6">
            <div>
                <Link to="/produits" className="mb-2 inline-flex items-center gap-1 text-sm text-secondary hover:text-dark">
                    <ArrowLeft size={16} /> Mes produits
                </Link>
                <h2 className="text-2xl font-bold">{editing ? "Modifier le produit" : "Ajouter un produit"}</h2>
            </div>

            {banner && (
                <div
                    className={`rounded-xl px-4 py-3 text-sm ${banner.type === "success" ? "bg-yello text-green" : "bg-light text-badge"
                        }`}
                >
                    <p>{banner.text}</p>
                    {banner.details?.length > 0 && (
                        <ul className="mt-1 list-disc pl-5">
                            {banner.details.map((d) => <li key={d}>{d}</li>)}
                        </ul>
                    )}
                </div>
            )}
            {status === "rejected" && product.rejectionReason && (
                <div className="rounded-xl bg-light px-4 py-3 text-sm text-badge">
                    Produit refusé par l'équipe. Motif : {product.rejectionReason}
                </div>
            )}
            {live && (
                <div className="rounded-xl bg-warning/15 px-4 py-3 text-sm">
                    {status === "published"
                        ? "Ce produit est publié : toute modification le retire de la vente jusqu'à sa nouvelle validation."
                        : "Ce produit est en cours de validation."}
                </div>
            )}

            <Section title="Informations">
                <Input id="p-name" label="Nom du produit" value={form.name} onChange={onInput("name")} error={errors.name} />
                <Select
                    id="p-category"
                    label="Catégorie"
                    className="w-full"
                    value={form.category}
                    onChange={set("category")}
                    options={[{ value: "", label: "Choisir une catégorie" }, ...categories]}
                />
                {errors.category && <p className="-mt-3 text-xs text-badge">{errors.category}</p>}
                <Textarea id="p-desc" label="Description" rows={5} value={form.description} onChange={onInput("description")} />
            </Section>

            <Section title={`Prix et stock (${currency})`}>
                <div className="grid gap-4 sm:grid-cols-3">
                    <Input id="p-prix" label="Prix" inputMode="decimal" value={form.prix} onChange={onInput("prix")} error={errors.prix} />
                    <Input id="p-old" label="Prix barré (facultatif)" inputMode="decimal" value={form.prixold}
                        onChange={onInput("prixold")} error={errors.prixold} />
                    {!form.hasVariants && (
                        <Input id="p-stock" label="Stock" inputMode="numeric" value={form.stock}
                            onChange={onInput("stock")} error={errors.stock} />
                    )}
                </div>
            </Section>

            <Section title="Photos">
                <ImageListEditor images={form.images} onChange={set("images")} />
            </Section>

            <Section title="Variantes">
                <label className="flex cursor-pointer items-center gap-3 text-sm font-medium">
                    <input
                        type="checkbox"
                        checked={form.hasVariants}
                        onChange={(e) =>
                            setForm((f) => ({
                                ...f,
                                hasVariants: e.target.checked,
                                variants: e.target.checked && f.variants.length === 0 ? [newVariant()] : f.variants,
                            }))
                        }
                        className="h-4 w-4 accent-orange"
                    />
                    Ce produit existe en plusieurs couleurs ou tailles
                </label>
                {form.hasVariants && (
                    <>
                        {errors.variants && <p className="text-xs text-badge">{errors.variants}</p>}
                        <VariantsEditor
                            variants={form.variants}
                            images={form.images}
                            errors={errors.rows}
                            onChange={set("variants")}
                        />
                    </>
                )}
            </Section>

            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                    {editing && (
                        <Button variant="ghost" className="text-badge" onClick={() => setArchiving(true)}>
                            Archiver ce produit
                        </Button>
                    )}
                </div>
                <div className="flex flex-col gap-3 sm:flex-row">
                    <Button variant="outline" loading={saving === "draft"} disabled={!!saving} onClick={() => save(false)}>
                        {live ? "Enregistrer les modifications" : "Enregistrer le brouillon"}
                    </Button>
                    {!live && (
                        <Button loading={saving === "submit"} disabled={!!saving} onClick={() => save(true)}>
                            Enregistrer et soumettre
                        </Button>
                    )}
                </div>
            </div>

            <ConfirmModal
                open={archiving}
                title="Archiver le produit ?"
                message="Le produit ne sera plus visible ni modifiable. Cette action est définitive."
                confirmLabel="Archiver"
                onClose={() => setArchiving(false)}
                onConfirm={archive}
            />
        </div>
    );
}

export default function ProductFormPage() {
    const { id } = useParams();
    const { shop, error: shopError } = useMyShop();
    const [product, setProduct] = useState(id ? undefined : null);
    const [error, setError] = useState("");

    useEffect(() => {
        if (!id) return;
        let alive = true;
        getMyProduct(id)
            .then((p) => alive && setProduct(p))
            .catch((err) => alive && setError(err.message));
        return () => {
            alive = false;
        };
    }, [id]);

    const failure = error || shopError;
    if (failure) return <div className="rounded-xl bg-light px-4 py-3 text-sm text-badge">{failure}</div>;
    if (shop === undefined || product === undefined) {
        return (
            <div className="flex justify-center p-10">
                <Loader2 size={28} className="animate-spin text-orange" />
            </div>
        );
    }
    if (shop === null) return <div className="rounded-xl bg-light px-4 py-3 text-sm text-badge">Aucune boutique n'est rattachée à votre compte.</div>;

    return <ProductForm key={product?.id ?? "new"} shop={shop} product={product} />;
}