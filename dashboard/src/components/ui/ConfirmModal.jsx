import Modal from "@/components/ui/Modal";
import Button from "@/components/ui/Button";
import { useState } from "react";

export default function ConfirmModal({
    open,
    title,
    message,
    confirmLabel = "Confirmer",
    onClose,
    onConfirm
}) {
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState("");

    const confirm = async () => {
        setSubmitting(true);
        setError("");
        try {
            await onConfirm();
        } catch (err) {
            setError(err.message);
        } finally {
            setSubmitting(false);
        }
    };

    const close = () => {
        setError("");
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
                    <Button
                        children="Annuler"
                        variant="outline"
                        onClick={close}
                    />
                    <Button
                        children={confirmLabel}
                        onClick={confirm}
                        loading={submitting}
                    />
                </>
            }
        >
            <p className="text-sm text-secondary">{message}</p>
            {error && <p className="mt-3 rounded-lg bg-light px-3 py-2 text-sm text-badge">{error}</p>}
        </Modal>
    )
}