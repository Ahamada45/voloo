import { useCallback, useEffect, useState } from "react";
import { Trash2, UserRoundX } from "lucide-react";
import Button from "@/components/ui/Button";
import ConfirmModal from "@/components/ui/ConfirmModal";
import DataTable from "@/components/ui/DataTable";
import Input from "@/components/ui/Input";
import Modal from "@/components/ui/Modal";
import { inviteCourier, listCouriers, removeCourier, revokeInvite } from "@/services/vendor";
import PageHeader from "@/components/ui/PageHeader";
import AlertBanner from "@/components/ui/AlertBanner";


function InviteForm({ onSubmit, serverError }) {
    const [phone, setPhone] = useState("");
    const [error, setError] = useState("");

    const handleSubmit = (e) => {
        e.preventDefault();
        const clean = phone.replace(/[\s.-]/g, "");
        if (!/^\+\d{8,15}$/.test(clean)) {
            setError("Numéro invalide : utilisez le format international (ex. +269 345 67 89).");
            return;
        }
        onSubmit(clean);
    };

    return (
        <form id="invite-form" onSubmit={handleSubmit} noValidate className="space-y-3">
            {serverError && <p className="rounded-lg bg-light px-3 py-2 text-sm text-badge">{serverError}</p>}
            <Input
                id="invite-phone"
                type="tel"
                label="Numéro de téléphone du livreur"
                placeholder="+269 345 67 89"
                value={phone}
                onChange={(e) => {
                    setPhone(e.target.value);
                    setError("");
                }}
                error={error}
            />
            <p className="text-xs text-inactive">
                Le livreur doit déjà avoir un compte Voloo. Il recevra l'invitation dans l'application et devra l'accepter.
            </p>
        </form>
    );
}

function InviteModal({ open, onClose, onInvite }) {
    const [submitting, setSubmitting] = useState(false);
    const [serverError, setServerError] = useState("");

    const submit = async (phone) => {
        setSubmitting(true);
        setServerError("");
        try {
            await onInvite(phone);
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
            title="Inviter un livreur"
            footer={
                <>
                    <Button variant="outline" onClick={close}>Annuler</Button>
                    <Button type="submit" form="invite-form" loading={submitting}>Envoyer l'invitation</Button>
                </>
            }
        >
            <InviteForm onSubmit={submit} serverError={serverError} />
        </Modal>
    );
}

function RowAction({ label, onClick }) {
    return (
        <div className="flex justify-end">
            <button
                onClick={onClick}
                aria-label={label}
                title={label}
                className="cursor-pointer rounded-lg p-2 text-badge hover:bg-gray"
            >
                <Trash2 size={16} />
            </button>
        </div>
    );
}

export default function Livreurs() {
    const [data, setData] = useState(undefined);
    const [error, setError] = useState("");
    const [notice, setNotice] = useState(null);
    const [inviting, setInviting] = useState(false);
    const [toRemove, setToRemove] = useState(null);
    const [toRevoke, setToRevoke] = useState(null);

    const load = useCallback(async () => {
        try {
            setData(await listCouriers());
            setError("");
        } catch (err) {
            setError(err.message);
        }
    }, []);

    useEffect(() => {
        load();
    }, [load]);

    const invite = async (phone) => {
        await inviteCourier(phone);
        setInviting(false);
        setNotice({ type: "success", text: "Invitation envoyée. Le livreur doit l'accepter dans l'application." });
        load();
    };

    const remove = async () => {
        await removeCourier(toRemove.id);
        setToRemove(null);
        setNotice({ type: "success", text: "Livreur retiré." });
        load();
    };

    const revoke = async () => {
        await revokeInvite(toRevoke.id);
        setToRevoke(null);
        setNotice({ type: "success", text: "Invitation annulée." });
        load();
    };

    const banner = notice ?? (error ? { type: "error", text: error } : null);
    const loading = data === undefined;

    return (
        <>
            <div className="space-y-6">
                <PageHeader
                    title="Mes livreurs"
                    subtitle="Gérez les livreurs qui livrent les colis de votre boutique"
                    action={
                        <Button
                            icon={UserRoundX} className="w-full sm:w-auto"
                            children="Inviter un livreur"
                            onClick={() => setInviting(true)}
                        />
                    }
                />
                <AlertBanner alerts={banner} />
                <section className="space-y-2">
                    <DataTable
                        columns={[
                            { key: "name", header: "Nom", render: (c) => <span className="font-medium">{c.name}</span> },
                            { key: "phone", header: "Téléphone" },
                            { key: "actions", header: "", render: (c) => <RowAction label="Retirer ce livreur" onClick={() => setToRemove(c)} /> },
                        ]}
                        rows={data?.couriers ?? []}
                        emptyMessage={loading ? "Chargement..." : "Aucun livreur pour l'instant"}
                    />
                </section>

                {data?.invites.length > 0 && (
                    <section className="space-y-2">
                        <h3 className="font-semibold">Invitations en attente</h3>
                        <DataTable
                            columns={[
                                { key: "name", header: "Nom", render: (i) => <span className="font-medium">{i.name}</span> },
                                { key: "phone", header: "Téléphone" },
                                {
                                    key: "createdAt",
                                    header: "Envoyée le",
                                    render: (i) => new Date(i.createdAt).toLocaleDateString("fr-FR"),
                                },
                                { key: "actions", header: "", render: (i) => <RowAction label="Annuler l'invitation" onClick={() => setToRevoke(i)} /> },
                            ]}
                            rows={data.invites}
                        />
                    </section>
                )}
            </div>

            <InviteModal open={inviting} onClose={() => setInviting(false)} onInvite={invite} />
            <ConfirmModal
                open={!!toRemove}
                title="Retirer ce livreur ?"
                message={`${toRemove?.name} ne verra plus vos colis. Ses colis pas encore partis seront libérés.`}
                confirmLabel="Retirer"
                onClose={() => setToRemove(null)}
                onConfirm={remove}
            />
            <ConfirmModal
                open={!!toRevoke}
                title="Annuler l'invitation ?"
                message={`L'invitation envoyée à ${toRevoke?.name} sera annulée.`}
                confirmLabel="Annuler l'invitation"
                onClose={() => setToRevoke(null)}
                onConfirm={revoke}
            />
        </>
    );
}