import { useState } from "react";
import Modal from "@/components/ui/Modal";
import Input from "@/components/ui/Input";
import Button from "@/components/ui/Button";

function TrackingForm({ onSubmit, serverError }) {
    const [carrier, setCarrier] = useState("");
    const [number, setNumber] = useState("");
    const [errors, setErrors] = useState({});

    const handleSubmit = (e) => {
        e.preventDefault();
        const found = {};
        if (carrier.trim().length < 2) found.carrier = "Indiquez le livreur";
        if (!/^[\w\- ]{4,40}$/.test(number.trim())) found.number = "Numéro de suivi invalide (4 à 40 caractères)";
        setErrors(found);
        if (Object.keys(found).length) return;
        onSubmit({ carrier: carrier.trim(), number: number.trim() });
    };

    return (
        <form id="tracking-form" onSubmit={handleSubmit} noValidate className="space-y-4">
            {serverError && <p className="rounded-lg bg-light px-3 py-2 text-sm text-badge">{serverError}</p>}
            <Input
                id="tracking-carrier"
                label="Livreur de colis"
                placeholder="Amana, DHL, La Poste..."
                value={carrier}
                onChange={(e) => {
                    setCarrier(e.target.value);
                    setErrors((er) => ({ ...er, carrier: undefined }));
                }}
                error={errors.carrier}
            />
            <Input
                id="tracking-number"
                label="Numéro de suivi"
                value={number}
                onChange={(e) => {
                    setNumber(e.target.value);
                    setErrors((er) => ({ ...er, number: undefined }));
                }}
                error={errors.number}
            />
        </form>
    );
}

export default function TrackingModal({ open, onClose, onSubmit }) {
    const [submitting, setSubmitting] = useState(false);
    const [serverError, setServerError] = useState("");

    const submit = async (tracking) => {
        setSubmitting(true);
        setServerError("");
        try {
            await onSubmit(tracking);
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
            title="Expédier le colis"
            footer={
                <>
                    <Button children="Annuler" variant="outline" onClick={close} />
                    <Button
                        type="submit"
                        children="Confirmer l'expédition"
                        form="tracking-form"
                        loading={submitting}
                    />
                </>
            }
        >
            <TrackingForm onSubmit={submit} serverError={serverError} />
        </Modal>
    );
}