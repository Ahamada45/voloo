import { Ban, Check, Clock, X } from "lucide-react-native";
import { COLORS } from "@/constant/theme";

const STATUS_VIEW = {
    pending: {
        icon: Clock,
        color: COLORS.warning,
        title: "Demande en cours d'examen",
        text: "Nous examinons votre demande. Vous pourrez vendre dès qu'elle sera approuvée.",
    },
    active: {
        icon: Check,
        color: COLORS.green,
        title: "Boutique approuvée",
        text: "Gérez vos produits et vos commandes depuis le tableau de bord VOLOO sur ordinateur, avec ce même compte. Vous pouvez continuer à acheter dans l'application.",
    },
    rejected: {
        icon: X,
        color: COLORS.badge,
        title: "Demande refusée",
        text: "Corrigez votre demande puis renvoyez-la pour un nouvel examen.",
    },
    suspended: {
        icon: Ban,
        color: COLORS.badge,
        title: "Boutique suspendue",
        text: "Votre boutique est suspendue. Contactez le support pour en savoir plus.",
    },
};

module.exports = { STATUS_VIEW }; 