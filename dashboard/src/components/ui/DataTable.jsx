import Pagination from "@/components/ui/Pagination";
import { CARD } from "@/constant/styles";

export default function DataTable({
    columns,
    rows,
    rowKey = "id",
    selectedId,
    onSelect,
    renderCard,
    pagination,
    emptyMessage = "Aucun résultat",
}) {
    const isSelected = (row) => selectedId !== undefined && selectedId === row[rowKey];

    return (
        <div className={`overflow-hidden ${CARD}`}>
            {rows.length === 0 ? (
                <p className="p-10 text-center text-sm text-inactive">{emptyMessage}</p>
            ) : (
                <>
                    {/* TABLEAU */}
                    <div className={`overflow-x-auto ${renderCard ? "hidden md:block" : ""}`}>
                        <table className="w-full text-left text-sm">
                            <thead className="bg-border text-secondary uppercase">
                                <tr>
                                    {columns.map((col) => (
                                        <th key={col.key} className="whitespace-nowrap px-4 py-3 font-semibold">
                                            {col.header}
                                        </th>
                                    ))}
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-border">
                                {rows.map((row) => (
                                    <tr
                                        key={row[rowKey]}
                                        onClick={() => onSelect?.(row)}
                                        className={`${onSelect ? "cursor-pointer" : ""} hover:bg-background ${isSelected(row) ? "bg-light/60" : ""
                                            }`}
                                    >
                                        {columns.map((col) => (
                                            <td key={col.key} className={`px-4 py-3 ${col.className ?? ""}`}>
                                                {col.render ? col.render(row) : row[col.key]}
                                            </td>
                                        ))}
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>

                    {/* CARTE MOBILE */}
                    {renderCard && (
                        <ul className="divide-y divide-border md:hidden">
                            {rows.map((row) => (
                                <li key={row[rowKey]}>
                                    <button
                                        type="button"
                                        onClick={() => onSelect?.(row)}
                                        className={`pointer w-full p-4 text-left ${isSelected(row) ? "bg-light/60" : ""}`}
                                    >
                                        {renderCard(row)}
                                    </button>
                                </li>
                            ))}
                        </ul>
                    )}
                </>
            )}

            {pagination && <Pagination {...pagination} />}
        </div>
    );
}