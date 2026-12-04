import { FIELD } from "@/constant/styles";

export default function Input({
    label,
    id,
    type = "text",
    value,
    onChange,
    placeholder,
    error,
    icon: Icon,
    onIconClick,
    className = "",
    ...props
}) {
    return (
        <div className="w-full">
            {label && (
                <label htmlFor={id} className="mb-1.5 block text-sm font-medium text-secondary">{label}</label>
            )}
            <div className="relative">
                <input
                    id={id}
                    type={type}
                    value={value}
                    onChange={onChange}
                    placeholder={placeholder}
                    className={`${error ? "border-badge" : "", FIELD} ${className}`}
                    {...props}
                />
                {Icon && (
                    <button
                        type="button"
                        onClick={onIconClick}
                        className="absolute inset-y-0 right-0 flex w-11 items-center justify-center text-inactive hover:text-dark pointer"
                    >
                        <Icon className="icons" size={20} />
                    </button>
                )}
            </div>
        </div>
    )
}