import { Plus, Trash2 } from "lucide-react";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import Select from "@/components/ui/Select";
import { newVariant } from "@/utils/variants";

export default function VariantsEditor({ variants, images, errors = {}, onChange }) {
    const set = (id, patch) => onChange(variants.map((v) => (v.id === id ? { ...v, ...patch } : v)));
    const imageOptions = [{ value: "", label: "Aucune" }, ...images.map((src, i) => ({ value: src, label: `Image ${i + 1}` }))];

    return (
        <div className="space-y-3">
            {variants.map((v) => (
                <div key={v.id} className="rounded-xl border border-border p-3">
                    <div className="grid gap-3 sm:grid-cols-[2fr_80px_1fr_1fr_1fr_auto] sm:items-end">
                        <Input id={`${v.id}-color`} label="Couleur" placeholder="Rouge" value={v.colorLabel}
                            onChange={(e) => set(v.id, { colorLabel: e.target.value })} />
                        <div>
                            <label className="mb-1.5 block text-sm font-medium text-secondary">Teinte</label>
                            <input
                                type="color"
                                value={v.colorHex}
                                onChange={(e) => set(v.id, { colorHex: e.target.value })}
                                className="h-10 w-full cursor-pointer rounded-lg border border-border bg-white p-1"
                            />
                        </div>
                        <Input id={`${v.id}-size`} label="Taille" placeholder="M" value={v.size}
                            onChange={(e) => set(v.id, { size: e.target.value })} />
                        <Input id={`${v.id}-stock`} label="Stock" inputMode="numeric" value={v.stock}
                            onChange={(e) => set(v.id, { stock: e.target.value })} />
                        <Select id={`${v.id}-image`} label="Image de la couleur" className="w-full" value={v.image}
                            onChange={(image) => set(v.id, { image })} options={imageOptions} />
                        <button
                            onClick={() => onChange(variants.filter((x) => x.id !== v.id))}
                            aria-label="Supprimer la variante"
                            className="cursor-pointer self-end rounded-lg p-2.5 text-badge hover:bg-gray"
                        >
                            <Trash2 size={18} />
                        </button>
                    </div>
                    {errors[v.id] && <p className="mt-2 text-xs text-badge">{errors[v.id]}</p>}
                </div>
            ))}

            <Button variant="outline" icon={Plus} onClick={() => onChange([...variants, newVariant()])}>
                Ajouter une variante
            </Button>
        </div>
    );
}