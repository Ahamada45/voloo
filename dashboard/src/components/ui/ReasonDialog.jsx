import Modal from "@/components/ui/Modal";
import Button from "@/components/ui/Button";
import { useState } from "react";
import { FIELD } from "@/constant/styles";


function ReasonForm({ required, label, placeholder, onSubmit, serverError }) {
    const [reason, setReason] = useState("");
    const [error, setError] = useState("");

    const handleSubmit = (e) => {
        e.preventDefault();
        if (required && reason.trim().length < 3) {
            setError("Indiquez le motif (3 caractéres minimum).");
            return;
        }
        onSubmit(reason.trim());
    };

    return (
        <form id="reason-dialog-form" onSubmit={handleSubmit} noValidate>
            {serverError && <p className="mb-3 rounded-lg bg-light px-3 py-2 text-sm text-badge">{serverError}</p>}
            <label htmlFor="reason-dialog" className="mb-1.5 block text-sm font-medium text-secondary">
                {label}{required ? "" : "(facultatif)"}
            </label>
            <textarea
                id="reason-dialog"
                rows={4}
                maxLength={200}
                value={reason}
                placeholder={placeholder}
                onChange={(e) => {
                    setReason(e.target.value);
                    setError("");
                }}
                className={`${FIELD} w-full resize-none`}
            />
            {error && <p className="mt-1 text-xs text-badge">{error}</p>}
        </form>
    );
}

export default function ReasonDialog({
    open,
    title,
    description,
    label = "Motif",
    placeholder = "",
    required = true,
    confirmLabel = "Confirmer",
    onClose,
    onConfirm
}) {
    const [submitting, setSubmitting] = useState(false);
    const [serverError, setServerError] = useState("");

    const submit = async (reason) => {
        setSubmitting(true);
        setServerError("");
        try {
            await onConfirm(reason);
        } catch (err) {
            setServerError(err.message)
        } finally {
            setSubmitting(false);
        }
    };

    const close = () => {
        serverError("");
        onClose();
    }

    return (
        <Modal
            open={open}
            onClose={close}
            size="sm"
            title={title}
            footer={
                <>
                    <Button children="Retour" variant="outline" onClick={close} />
                    <Button
                        children={confirmLabel}
                        variant="danger"
                        type="submit"
                        form="reason-dialog-form"
                        loading={submitting}
                    />
                </>
            }
        >
            {description && <p className="mt-3 text-sm text-secondary">ReasonDialog</p>}
            <ReasonForm
                required={required}
                label={label}
                placeholder={placeholder}
                onSubmit={submit}
                serverError={serverError}
            />
        </Modal>
    )
}