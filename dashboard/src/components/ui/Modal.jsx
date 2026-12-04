import { useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";
import { SIZES, CARD } from "@/constant/styles";

export default function Modal({ open, onClose, title, children, footer, size = "md" }) {
    const closeRef = useRef(onClose);
    useEffect(() => {
        closeRef.current = onClose;
    });

    useEffect(() => {
        if (!open) return;
        const onKey = (e) => e.key === "Escape" && closeRef.current();
        document.addEventListener("keydown", onKey);
        const previous = document.body.style.overflow;
        document.body.style.overflow = "hidden";
        return () => {
            document.removeEventListener("keydown", onKey);
            document.body.style.overflow = previous;
        };
    }, [open]);

    if (!open) return null;

    return createPortal(
        <div className="fixed inset-0 z-60 flex items-end justify-center sm:items-center sm:p-4">
            <div className="absolute inset-0 bg-dark/50" onClick={onClose} />
            <div
                role="dialog"
                aria-modal="true"
                aria-label={title}
                className={`relative flex max-h-[90vh] w-full flex-col shadow-xl ${SIZES[size] ?? SIZES.md} ${CARD}`}
            >
                <div className="flex items-center justify-between border-b border-border px-5 py-4">
                    <h3 className="text-lg font-bold">{title}</h3>
                    <button
                        type="button"
                        onClick={onClose}
                        aria-label="Fermer"
                        className="cursor-pointer rounded-full p-1 text-secondary hover:bg-gray bg-gray"
                    >
                        <X size={20} className="icons" />
                    </button>
                </div>

                <div className="flex-1 overflow-y-auto px-5 py-4">{children}</div>

                {footer && (
                    <div className="flex flex-col-reverse gap-2 border-t border-border px-5 py-4 sm:flex-row sm:justify-end">
                        {footer}
                    </div>
                )}
            </div>
        </div>,
        document.body
    );
}