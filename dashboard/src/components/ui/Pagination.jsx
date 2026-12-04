import { ChevronLeft, ChevronRight } from "lucide-react";

function getPages(page, pages) {
    if (pages <= 7) return Array.from({ length: pages }, (_, i) => i + 1);
    const list = [...new Set([1, pages, page - 1, page, page + 1])]
        .filter((p) => p >= 1 && p <= pages)
        .sort((a, b) => a - b);
    const out = [];
    list.forEach((p, i) => {
        if (i && p - list[i - 1] > 1) out.push("…");
        out.push(p);
    });
    return out;
}

export default function Pagination({ page, total, pageSize, onPage, label = "résultats" }) {
    const pages = Math.max(1, Math.ceil(total / pageSize));
    const from = total === 0 ? 0 : (page - 1) * pageSize + 1;
    const to = Math.min(page * pageSize, total);

    return (
        <div className="flex flex-col items-center justify-between gap-3 border-t border-border p-4 text-sm text-secondary sm:flex-row">
            <p>Affichage de {from} à {to} sur {total} {label}</p>
            <div className="flex items-center gap-1">
                <button
                    disabled={page === 1}
                    onClick={() => onPage(page - 1)}
                    aria-label="Page précédente"
                    className="pointer flex h-7 w-7 items-center justify-center radius border border-border disabled:opacity-40"
                >
                    <ChevronLeft size={18} className="icons" />
                </button>
                {getPages(page, pages).map((p, i) =>
                    p === "…" ? (
                        <span key={`dots-${i}`} className="px-1">…</span>
                    ) : (
                        <button
                            key={p}
                            onClick={() => onPage(p)}
                            className={`pointer h-7 w-7 radius border text-sm font-medium ${p === page ? "border-orange bg-orange text-white" : "border-border"
                                }`}
                        >
                            {p}
                        </button>
                    )
                )}
                <button
                    disabled={page === pages}
                    onClick={() => onPage(page + 1)}
                    aria-label="Page suivante"
                    className="pointer flex h-7 w-7 items-center justify-center radius border border-border disabled:opacity-40"
                >
                    <ChevronRight size={18} className="icons" />
                </button>
            </div>
        </div>
    );
}