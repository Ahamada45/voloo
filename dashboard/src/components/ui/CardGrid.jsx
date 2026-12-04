import { CARD } from "@/constant/styles";
import { ArrowUp } from "lucide-react";

export default function CardGrid({
    count,
    label,
    icon: Icon,
    trend,
    tone = "",
    chart = null,
    onClick
}) {

    return (
        <button className={`${CARD}`} onClick={onClick}>
            <div className={`flex items-center gap-3 p-4 text-left`}>
                <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full ${tone}`}>
                    <Icon size={22} />
                </div>
                <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                        <p className="text-2xl font-bold leading-none"> {count ?? "0"}</p>
                        {trend != null && (
                            <span className="flex shrink-0 items-center gap-1 text-sm font-bold leading-none text-green">
                                <ArrowUp size={16} />
                                {trend}
                            </span>
                        )}
                    </div>
                    <p className="mt-1 text-xs text-secondary sm:text-sm">
                        {label}
                    </p>
                </div>
            </div>
            {chart &&
                <div className="shrink-0">
                    {chart}
                </div>
            }
        </button>

    );
}