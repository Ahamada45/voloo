import { API } from "@/services/api";

const MAX_SIZE = 5 * 1024 * 1024;

export async function uploadImage(file, purpose) {
    if (!file.type.startsWith("image/")) throw new Error("Le fichier doit être une image.");
    if (file.size > MAX_SIZE) throw new Error("L'image ne doit pas dépasser 5 Mo.");

    const sig = await API("/uploads/sign", { method: "POST", body: { purpose } });

    const body = new FormData();
    body.append("file", file);
    body.append("api_key", sig.apiKey);
    body.append("timestamp", sig.timestamp);
    body.append("folder", sig.folder);
    body.append("signature", sig.signature);

    let res;
    try {
        res = await fetch(`https://api.cloudinary.com/v1_1/${sig.cloudName}/image/upload`, { method: "POST", body });
    } catch {
        throw new Error("Envoi de l'image impossible. Vérifiez votre connexion.");
    }

    const data = await res.json().catch(() => null);
    if (!res.ok || !data?.secure_url) throw new Error(data?.error?.message ?? "L'envoi de l'image a échoué.");
    return data.secure_url;
}