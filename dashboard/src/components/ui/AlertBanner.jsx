export default function AlertBanner({ alerts }) {
    if (!alerts?.text) return null;

    const styles =
        alerts.type === "success"
            ? "bg-yello text-green"
            : "bg-light text-badge";

    return (
        <div className={`radius px-4 py-3 text-sm ${styles}`}>
            {alerts.text}
        </div>
    )
}