import { useState } from "react";
import Modal from "@/components/ui/Modal";
import Button from "@/components/ui/Button";
import { FIELD } from "@/constant/styles";

function ReasonForm({ required, onSubmit }) {
    const [reason, setReason] = useState("");
    const [error, setError] = useState("");

    const handleSubmit = (e) => {
        e.preventDefault();
        if (required && reason.trim().length < 3) {
            setError("Indiquez le motif (3 caractères minimum).");
            return;
        }
        onSubmit(reason.trim());
    };

    return (
        <form id="reason-form" onSubmit={handleSubmit} noValidate>
            <label htmlFor="reason" className="mb-1.5 block text-sm font-medium text-secondary">
                Motif {required ? "" : "(facultatif)"}
            </label>
            <textarea
                id="reason"
                rows={4}
                maxLength={300}
                value={reason}
                onChange={(e) => {
                    setReason(e.target.value);
                    setError("");
                }}
                placeholder="Ce message sera visible par le vendeur"
                className={`${FIELD} w-full resize-none`}
            />
            {error && <p className="mt-1 text-xs text-badge">{error}</p>}
        </form>
    );
}

export default function ReasonModal({ target, onClose, onConfirm }) {
    const [submitting, setSubmitting] = useState(false);
    const rejected = target?.status === "rejected";

    const confirm = async (reason) => {
        setSubmitting(true);
        try {
            await onConfirm(target.id, target.status, reason);
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <Modal
            open={!!target}
            onClose={onClose}
            size="sm"
            title={rejected ? "Rejeter la demande" : "Suspendre le vendeur"}
            footer={
                <>
                    <Button variant="outline" onClick={onClose}>Annuler</Button>
                    <Button variant="danger" type="submit" form="reason-form" loading={submitting}>Confirmer</Button>
                </>
            }
        >
            <ReasonForm required={rejected} onSubmit={confirm} />
        </Modal>
    );
}