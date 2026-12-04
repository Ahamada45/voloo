export default function PageHeader({ title, subtitle, action = null }) {
    return (
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
                <h2 className="text-2xl font-bold">{title}</h2>
                <p className="text-sm text-secondary">{subtitle}</p>
            </div>
            {action && <div className="w-full sm:w-auto">{action}</div>}
        </div>
    )
}