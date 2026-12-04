const STATS = [
    { label: 'Commandes', value: '0' },
    { label: 'Produits', value: '0' },
    { label: 'Revenus', value: '0 KMF' },
    { label: 'Clients', value: '0' },
]

export default function Overview() {
    return (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {STATS.map((s) => (
                <div key={s.label} className="radius border border-border bg-white p-5">
                    <p className="text-sm text-inactive">{s.label}</p>
                    <p className="mt-2 text-2xl font-bold">{s.value}</p>
                </div>
            ))}
        </div>
    )
}