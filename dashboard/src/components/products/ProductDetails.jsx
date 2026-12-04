import { useState } from "react";
import { Package, X } from "lucide-react";
import { ProductBadge } from "@/components/products/ProductList";
import { stockOf } from "@/constant/products";
import { formatMoney } from "@/utils/money";

function Gallery({ images }) {
    const [index, setIndex] = useState(0);

    if (!images?.length) {
        return (
            <div className="flex h-48 items-center justify-center rounded-xl bg-gray text-muted">
                <Package size={36} />
            </div>
        );
    }
    return (
        <div>
            <img src={images[index]} alt="" className="h-56 w-full rounded-xl bg-gray object-contain" />
            {images.length > 1 && (
                <div className="mt-2 flex gap-2 overflow-x-auto">
                    {images.map((src, i) => (
                        <button
                            key={src}
                            onClick={() => setIndex(i)}
                            className={`h-12 w-12 shrink-0 cursor-pointer overflow-hidden rounded-lg border-2 ${i === index ? "border-orange" : "border-transparent"
                                }`}
                        >
                            <img src={src} alt="" className="h-full w-full object-cover" />
                        </button>
                    ))}
                </div>
            )}
        </div>
    );
}

function Section({ title, children }) {
    return (
        <div className="mt-5">
            <h4 className="mb-2 text-sm font-semibold">{title}</h4>
            <div className="space-y-2 text-sm">{children}</div>
        </div>
    );
}

export default function ProductDetails({ product, categoryNames, onApprove, onReject, onClose }) {
    if (!product) return <p className="p-6 text-center text-sm text-inactive">Sélectionnez un produit</p>;

    const cur = product.shop?.currency;
    const canApprove = product.status === "pending" || product.status === "rejected";
    const canReject = product.status === "pending" || product.status === "published";

    return (
        <div className="p-5">
            <div className="flex items-center justify-between">
                <h3 className="text-lg font-bold">Détails du produit</h3>
                {onClose && (
                    <button onClick={onClose} aria-label="Fermer" className="cursor-pointer rounded-lg p-1 hover:bg-gray">
                        <X size={22} />
                    </button>
                )}
            </div>

            <div className="mt-4">
                <Gallery key={product.id} images={product.images} />
            </div>

            <div className="mt-4 flex items-start justify-between gap-2">
                <p className="font-bold">{product.name}</p>
                <ProductBadge status={product.status} />
            </div>
            <p className="mt-1 text-lg font-semibold text-orange">
                {formatMoney(product.prix, cur)}{" "}
                {product.prixold && (
                    <span className="text-sm font-normal text-inactive line-through">{formatMoney(product.prixold, cur)}</span>
                )}
            </p>
            <p className="text-sm text-secondary">
                {product.shop?.name} · {categoryNames[product.categoryId] ?? product.categoryId} · stock {stockOf(product)}
            </p>

            {product.status === "rejected" && product.rejectionReason && (
                <p className="mt-3 rounded-lg bg-light px-3 py-2 text-sm text-badge">Motif du refus : {product.rejectionReason}</p>
            )}

            {product.description && (
                <Section title="Description">
                    <p className="whitespace-pre-line text-secondary">{product.description}</p>
                </Section>
            )}

            {product.variants?.length > 0 && (
                <Section title={`Variantes (${product.variants.length})`}>
                    {product.variants.map((v) => (
                        <div key={v.id} className="flex items-center justify-between gap-2">
                            <span className="flex items-center gap-2">
                                {v.color?.hex && (
                                    <span className="h-4 w-4 rounded-full border border-border" style={{ backgroundColor: v.color.hex }} />
                                )}
                                {[v.color?.label, v.size].filter(Boolean).join(" · ")}
                            </span>
                            <span className="text-secondary">stock {v.stock}</span>
                        </div>
                    ))}
                </Section>
            )}

            <div className="mt-6 space-y-2">
                {canApprove && (
                    <button
                        onClick={() => onApprove(product)}
                        className="w-full cursor-pointer rounded-xl bg-green py-2.5 text-sm font-semibold text-white hover:opacity-90"
                    >
                        Publier le produit
                    </button>
                )}
                {canReject && (
                    <button
                        onClick={() => onReject(product)}
                        className="w-full cursor-pointer rounded-xl border border-border bg-white py-2.5 text-sm font-semibold text-badge hover:bg-gray"
                    >
                        {product.status === "published" ? "Retirer de la vente" : "Refuser le produit"}
                    </button>
                )}
            </div>
        </div>
    );
}