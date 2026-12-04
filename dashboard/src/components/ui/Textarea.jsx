import { FIELD } from "@/constant/styles";

export default function Textarea({ id, label, error, className = "", ...props }) {
    return (
        <div className="w-full">
            {label && <label htmlFor={id} className="mb-1.5 block text-sm font-medium text-secondary">{label}</label>}
            <textarea id={id} className={`${FIELD} w-full resize-y ${error ? "border-badge" : ""} ${className}`} {...props} />
            {typeof error === "string" && <p className="mt-1 text-xs text-badge">{error}</p>}
        </div>
    );
}