import {
    LayoutDashboard,
    Store,
    UserRoundGroup,
    UserRoundCog,
    LayoutList,
    Package,
    ShoppingBag,
    Bell,
    MessagesCircle,
    Settings,
    Truck,
} from "lucide-react";
import { ROLES } from "@/constant/roles";

const ALL = [ROLES.ADMIN, ROLES.VENDOR];

export const MENU = [
    { label: "Tableau de bord", path: "/", icon: LayoutDashboard, roles: ALL },
    { label: "Vendeurs", path: "/vendeurs", icon: Store, roles: [ROLES.ADMIN] },
    { label: "Clients", path: "/clients", icon: UserRoundGroup, roles: ALL },
    { label: "Admins", path: "/admins", icon: UserRoundCog, roles: ALL },
    { label: "Catégories", path: "/categories", icon: LayoutList, roles: [ROLES.ADMIN] },
    { label: "Produits", path: "/produits", icon: Package, roles: ALL },
    { label: "Commandes", path: "/commandes", icon: ShoppingBag, roles: ALL },
    { label: "Livreurs", path: "/livreurs", icon: Truck, roles: [ROLES.VENDOR] },
    { label: "Notifications", path: "/Notifications", icon: Bell, roles: ALL },
    { label: "Messageries", path: "/Messageries", icon: MessagesCircle, roles: ALL },
    { label: "Paramètres", path: "/parametres", icon: Settings, roles: ALL },
]