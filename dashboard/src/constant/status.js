import { Ban, CheckCircle2, ClipboardList, Clock, FileText, Package, Truck, Users, XCircle } from "lucide-react";

export const ORDER_STATS = [
    { status: "confirmed", label: "À traiter", icon: ClipboardList, tone: "bg-light text-orange" },
    { status: "preparing", label: "En préparation", icon: Package, tone: "bg-primary/15 text-primary" },
    { status: "shipped", label: "Expédiées", icon: Truck, tone: "bg-warning/15 text-warning" },
    { status: "delivered", label: "Livrées", icon: CheckCircle2, tone: "bg-yello text-green" },
];

export const VENDOR_STATS = [
    { key: "total", label: "Total vendeurs", icon: Users, tone: "bg-light text-orange" },
    { key: "active", label: "Approuvés", icon: CheckCircle2, tone: "bg-yello text-green" },
    { key: "pending", label: "En attente", icon: Clock, tone: "bg-warning/15 text-warning" },
    { key: "suspended", label: "Suspendus", icon: Ban, tone: "bg-badge/10 text-badge" },
];

export const PRODUCT_STATS = [
    { status: "pending", label: "À valider", icon: Clock, tone: "bg-warning/15 text-warning" },
    { status: "published", label: "Publiés", icon: CheckCircle2, tone: "bg-yello text-green" },
    { status: "rejected", label: "Refusés", icon: XCircle, tone: "bg-badge/10 text-badge" },
];

export const MES_PRODUCT_STATS = [
    { status: "draft", label: "Brouillons", icon: FileText, tone: "bg-gray text-secondary" },
    { status: "pending", label: "À valider", icon: Clock, tone: "bg-warning/15 text-warning" },
    { status: "published", label: "Publiés", icon: CheckCircle2, tone: "bg-yello text-green" },
    { status: "rejected", label: "Refusés", icon: XCircle, tone: "bg-badge/10 text-badge" },
];