import { ROLES } from "@/constant/roles";
import { useAuth } from "@/hooks/useAuth";
import ProduitsAdmin from "@/pages/ProduitsAdmin";
import MesProduits from "@/pages/MesProduits";


export default function Produits() {
    const { user } = useAuth();
    return user.role === ROLES.ADMIN ?
        <ProduitsAdmin /> : <MesProduits />;
}