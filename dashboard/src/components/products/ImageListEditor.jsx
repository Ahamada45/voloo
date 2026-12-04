import { useRef, useState } from "react";
import { ImagePlus, Loader2, Star, X } from "lucide-react";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import { uploadImage } from "@/services/upload";

export default function ImageListEditor({ images, onChange, purpose = "product", max = 10, error }) {
    const fileRef = useRef(null);
    const [url, setUrl] = useState("");
    const [message, setMessage] = useState("");
    const [uploading, setUploading] = useState(false);

    const full = images.length >= max;

    const addUrl = () => {
        const value = url.trim();
        try {
            if (new URL(value).protocol !== "https:") throw new Error();
        } catch {
            return setMessage("Entrez une adresse d'image valide commençant par https://");
        }
        if (images.includes(value)) return setMessage("Cette image est déjà dans la liste.");
        onChange([...images, value]);
        setUrl("");
        setMessage("");
    };

    const onFiles = async (e) => {
        const files = [...e.target.files].slice(0, max - images.length);
        e.target.value = "";
        if (!files.length) return;

        setUploading(true);
        setMessage("");
        const added = [];
        try {
            for (const file of files) added.push(await uploadImage(file, purpose));
        } catch (err) {
            setMessage(err.message);
        } finally {
            setUploading(false);
            if (added.length) onChange([...images, ...added]);
        }
    };

    const makeCover = (i) => onChange([images[i], ...images.filter((_, idx) => idx !== i)]);
    const remove = (i) => onChange(images.filter((_, idx) => idx !== i));

    return (
        <div>
            {images.length > 0 && (
                <div className="grid grid-cols-3 gap-3 sm:grid-cols-5">
                    {images.map((src, i) => (
                        <div key={src} className="relative">
                            <img src={src} alt="" className="aspect-square w-full rounded-lg border border-border bg-gray object-cover" />
                            {i === 0 && (
                                <span className="absolute left-1 top-1 rounded bg-orange px-1.5 py-0.5 text-[10px] font-semibold text-white">
                                    Couverture
                                </span>
                            )}
                            <div className="absolute right-1 top-1 flex gap-1">
                                {i > 0 && (
                                    <button
                                        onClick={() => makeCover(i)}
                                        aria-label="Mettre en couverture"
                                        className="cursor-pointer rounded bg-white/90 p-1 hover:bg-white"
                                    >
                                        <Star size={14} />
                                    </button>
                                )}
                                <button
                                    onClick={() => remove(i)}
                                    aria-label="Retirer"
                                    className="cursor-pointer rounded bg-white/90 p-1 text-badge hover:bg-white"
                                >
                                    <X size={14} />
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            <div className="mt-3 flex flex-col gap-2 sm:flex-row sm:items-end">
                <input ref={fileRef} type="file" accept="image/*" multiple hidden onChange={onFiles} />
                <Button
                    variant="outline"
                    icon={uploading ? Loader2 : ImagePlus}
                    disabled={full || uploading}
                    onClick={() => fileRef.current?.click()}
                >
                    {uploading ? "Envoi..." : "Téléverser des images"}
                </Button>
                <div className="flex flex-1 gap-2">
                    <Input id="image-url" placeholder="ou adresse https d'une image" value={url}
                        onChange={(e) => { setUrl(e.target.value); setMessage(""); }} />
                    <Button variant="secondary" disabled={full || !url.trim()} onClick={addUrl}>Ajouter</Button>
                </div>
            </div>

            <p className="mt-2 text-xs text-inactive">
                {images.length}/{max} images · JPEG, PNG ou WebP, 5 Mo maximum · la première image est la couverture.
            </p>
            {(message || error) && <p className="mt-1 text-xs text-badge">{message || error}</p>}
        </div>
    );
}