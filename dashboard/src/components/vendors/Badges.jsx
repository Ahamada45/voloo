import { STATUS, TYPES } from "@/constant/vendors";

export function StatusBadge({ status }) {
  const s = STATUS[status] ?? STATUS.pending;
  return (
    <span className={`inline-flex whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-medium ${s.className}`}>
      {s.label}
    </span>
  );
}

export function Avatar({ name, className = "h-10 w-10 text-sm" }) {
  const initials = name.split(" ").map((w) => w[0]).join("").slice(0, 2).toUpperCase();
  return (
    <div className={`flex shrink-0 items-center justify-center bg-light font-bold text-orange ${className}`}>
      {initials}
    </div>
  );
};

export function TypeBadge({ type }) {
  const tone = type === "company" ? "bg-light text-orange" : "bg-primary/15 text-primary";
  return (
    <span className={`inline-flex whitespace-nowrap rounded-lg px-2.5 py-1 text-xs font-medium ${tone}`}>
      {TYPES[type] ?? "—"}
    </span>
  );
}