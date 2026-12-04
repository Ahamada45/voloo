import { CARD } from "@/constant/styles";

export default function FilterBar({ children }) {
    return (
        <div className={`flex flex-col gap-3 p-3 sm:flex-row ${CARD} mb-2`}>
            {children}
        </div>
    );
}