import { API } from "@/services/api";

export async function uploadImage(dataUri, purpose) {
    const sign = await API("/uploads/sign", { method: "POST", body: { purpose } });

    const form = new FormData();
    form.append("file", dataUri); 
    form.append("api_key", sign.apiKey);
    form.append("timestamp", String(sign.timestamp));
    form.append("folder", sign.folder);
    form.append("signature", sign.signature);

    let res;
    try {
        res = await fetch(sign.uploadUrl, { method: "POST", body: form });
    } catch (err) {
        console.warn("Envoi Cloudinary :", err?.message ?? err);
        throw new Error(`Envoi de l'image impossible (${err?.message ?? "réseau"}).`);
    }

    const data = await res.json().catch(() => null);
    if (!res.ok || !data?.secure_url) {
        throw new Error(data?.error?.message ?? "L'image n'a pas pu être envoyée.");
    }
    return data.secure_url;
}