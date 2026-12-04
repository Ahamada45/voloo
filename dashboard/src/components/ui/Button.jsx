import { Loader2 } from 'lucide-react';

const VARIANTS = {
    primary: "bg-orange text-white hover:opacity-90",
    secondary: "bg-gray text-dark hover:bg-border",
    outline: "border border-border bg-white text-dark hover:bg-gray",
    danger: "bg-badge text-white hover:opcity-90",
    ghost: "text-secondary hover:bg-gray hover:text-dark"
};

const SIZES = {
    sm: 'px-3 py-1.5 text-xs',
    md: 'px-4 py-2.5 text-sm',
    lg: 'px-6 py-3 text-base',
};

export default function Button({
    children,
    variant = "primary",
    size = "md",
    loading = false,
    disabled = false,
    icon: Icon,
    className = "",
    type = "button",
    ...props
}) {

    return (
        <button
            type={type}
            disabled={disabled || loading}
            className={`inline-flex pointer items-center justify-center gap-2 radius font-semibold transition disabled:cursor-not-allowed disabled:opacity-60 
                ${VARIANTS[variant] ?? VARIANTS.primary} ${SIZES[size] ?? SIZES.md} ${className}`}
            {...props}
        >
            {loading ? <Loader2 size={18} className="animate-spin" /> : Icon && <Icon size={18} />}
            {children}
        </button>
    )
}