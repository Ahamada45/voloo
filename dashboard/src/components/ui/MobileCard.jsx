export default function MobileCard({ avatar, title, subtitle, badge, children }) {
    return (
        <div className="flex items-start gap-3">
            {avatar}
            <div className="min-w-0 flex-1">
                <div className="flex items-start justify-between gap-2">
                    <p className="font-semibold">{title}</p>
                    {badge}
                </div>
                {subtitle && <p className="truncate text-xs text-inactive">{subtitle}</p>}
                {children && <div className="mt-2 space-y-2 text-sm">{children}</div>}
            </div>
        </div>
    );
}