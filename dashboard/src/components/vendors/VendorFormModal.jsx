import { useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import Modal from "@/components/ui/Modal";
import Input from "@/components/ui/Input";
import Button from "@/components/ui/Button";

const EMPTY = { name: "", email: "", phone: "", password: "" };

function validate(f) {
    const errors = {};
    if (!f.name.trim()) errors.name = "Le nom est obligatoire";
    if (!/^\S+@\S+\.\S+$/.test(f.email.trim())) errors.email = "Adresse e-mail invalide";
    if (f.phone.replace(/\D/g, "").length < 8) errors.phone = "Numéro de téléphone invalide";
    if (f.password.length < 8) errors.password = "8 caractères minimum";
    return errors;
}

function VendorForm({ onSubmit, serverError }) {
    const [form, setForm] = useState(EMPTY);
    const [errors, setErrors] = useState({});
    const [showPassword, setShowPassword] = useState(false);

    const change = (key) => (e) => {
        setForm((f) => ({ ...f, [key]: e.target.value }));
        setErrors((er) => ({ ...er, [key]: undefined }));
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        const found = validate(form);
        setErrors(found);
        if (Object.keys(found).length) return;
        onSubmit({
            name: form.name.trim(),
            email: form.email.trim().toLowerCase(),
            phone: form.phone.trim(),
            password: form.password,
        });
    };

    return (
        <form id="vendor-form" onSubmit={handleSubmit} noValidate className="space-y-4">
            {serverError && <p className="rounded-lg bg-light px-3 py-2 text-sm text-badge">{serverError}</p>}

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <Input id="vendor-name" label="Nom du vendeur" placeholder="Fatima Ali"
                    value={form.name} onChange={change("name")} error={errors.name} />
                <Input id="vendor-email" type="email" label="Adresse e-mail" placeholder="vendeur@exemple.com"
                    value={form.email} onChange={change("email")} error={errors.email} />
                <Input id="vendor-phone" type="tel" label="Téléphone (format international)" placeholder="+269 345 67 89"
                    value={form.phone} onChange={change("phone")} error={errors.phone} />
                <Input id="vendor-password" type={showPassword ? "text" : "password"} label="Mot de passe temporaire"
                    value={form.password} onChange={change("password")} error={errors.password}
                    icon={showPassword ? EyeOff : Eye} onIconClick={() => setShowPassword((s) => !s)} />
            </div>

            <p className="text-xs text-inactive">
                Le compte est créé avec le rôle vendeur. La boutique sera créée par le vendeur lui-même, puis validée ici.
            </p>
        </form>
    );
}

export default function VendorFormModal({ open, onClose, onSubmit }) {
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
            title="Nouveau vendeur"
            footer={
                <>
                    <Button variant="outline" onClick={close}>Annuler</Button>
                    <Button type="submit" form="vendor-form" loading={submitting}>Créer le compte</Button>
                </>
            }
        >
            <VendorForm onSubmit={submit} serverError={serverError} />
        </Modal>
    );
}