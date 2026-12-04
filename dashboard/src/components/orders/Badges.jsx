import { ORDER_STATUS } from "@/constant/orders";

export function ParcelBadge({ status }) {
    const s = ORDER_STATUS[status] ?? { label: status, className: "bg-gray text-secondary" };
    return (
        <span className={`inline-flex whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-medium ${s.className}`}>
            {s.label}
        </span>
    )
}