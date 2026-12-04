const MESSAGES = {
    // CONNECTION
    AUTH: {
        CONFIRM: "Veuillez remplir tous les champs.",
        REGISTER: "Compte créé avec succès !",
        LOGIN: "Connexion réussie !",
        LOGOUT: "Déconnexion réussie !",
        OTP: "Code OTP envoyé avec succès !",
        AUTORIZATION: "Accès refusé.",
        INVALID: "Identifiants incorrects.",
        EMAIL_EXISTS: "Cet email est déjà utilisé.",
        PHONE_EXISTS: "Ce numéro de téléphone est déjà utilisé.",
        IDENTIQUE: "Les mots de passe ne correspondent pas.",
        ACCEPT: "Vous devez accepter les conditions.",
        INVALID_PHONE: "Numéro de téléphone invalide.",
        INVALID_EMAIL: "Adresse e-mail invalide.",
        MIN: "Le mot de passe doit contenir au moins 8 caractères.",
        NEED_LOGIN: "Connexion requise.",
        EXPIRED: "Session expirée, veuillez vous reconnecter.",
        TOO_MANY: " Trop de tentatives, réessayer dans quelques minutes.",
        MAX: "Le mot de passe ne doit pas dépasser 72 caractères.",
    },

    // ORDERS
    ORDER: {
        NEED_ADDRESS: "Ajoutez une adresse de livraison pour continuer.",
        NEED_LOGIN: "Connectez-vous pour passer votre commande.",
        FAILED: "La commande n'a pas pu être enregistrée.",
        CHOOSE_PAYMENT: "Choisissez un mode de paiement pour chaque boutique.",
        PAYMENT_INVALID: "Ce mode de paiement n'est pas disponible pour cette boutique.",
        STOCK_CHANGED: "Votre panier a changé, vérifiez les articles puis réessayez.",
        NOT_FOUND: "Commande introuvable.",
        NOT_CANCELLABLE: "Cette commande ne peut plus être annulée.",
        NOTHING_TO_PAY: "Aucun paiement en attente pour cette commande.",
        CREATED: "Commande enregistrée.",
        CANCELLED: "L'annulation a été enregistrée.",
        PAID: "Paiement enregistré.",
        PARCEL_NOT_FOUND: "Colis introuvable.",
        BAD_TRANSITION: "Ce changement de statut n'est pas possible pour ce colis.",
        TRACKING_REQUIRED: "Indiquez le livreur et le numéro de suivi.",
        REASON_REQUIRED: "Indiquez le motif d'annulation.",
        PARCEL_UPDATED: "Statut du colis mis à jour.",
        PARCEL_CANCELLED: "Colis annulé avec succès.",
        REFUND_DONE: "Remboursement marqué comme effectué.",
        INVALID_CODE: "Le code doit contenir 6 chiffres.",
        CODE_WRONG: "Code incorrect.",
        CODE_LOCKED: "Trop d'essais. Réessayez dans quelques minutes.",
        CODE_UNAVAILABLE: "Le code de livraison n'est pas disponible pour ce colis.",
        DELIVERY_CONFIRMED: "Livraison confirmée.",
        USE_CODE: "Ce colis est confié à un livreur : la livraison se confirme avec le code du client.",
        COURIER_UNAVAILABLE: "Aucun livreur n'est attribué à ce colis.",
    },

    // COURIER
    COURIER: {
        NO_ACCOUNT: "Aucun compte Voloo avec ce numéro. La personne doit d'abord créer un compte.",
        CANNOT: "Ce compte ne peut pas devenir livreur.",
        ALREADY: "Cette personne est déjà l'un de vos livreurs.",
        PENDING: "Une invitation est déjà en attente pour ce numéro.",
        NOT_FOUND: "Livreur ou invitation introuvable.",
        IN_TRANSIT: "Ce livreur a des colis en cours de livraison.",
        INVITED: "Invitation envoyée.",
        ACCEPTED: "Vous êtes maintenant livreur de cette boutique.",
        DECLINED: "Invitation refusée.",
        ASSIGNED: "Livreur attribué.",
    },

    // PANIER
    CART: {
        UPDATED: "Panier mis à jour avec succès !",
        REMOVED: "L'article a été retiré du panier.",
        CLEARED: "Le panier a été vidé.",
    },

    // CATALOG 
    CATALOG: {
        PRODUCT_NOT_FOUND: "Produit introuvable.",
        SHOP_NOT_FOUND: "Boutique introuvable.",
        CATEGORY_NOT_FOUND: "Catégorie introuvable.",
        CATEGORY_EXISTS: "Cette catégorie existe déjà.",
        CATEGORY_IN_USE: "Cette catégorie contient des produits et ne peut pas être supprimée.",
        NO_SHOP: "Vous n'avez pas encore de boutique.",
        SHOP_EXISTS: "Vous avez déjà une boutique.",
        SHOP_NOT_ACTIVE: "Votre boutique doit être activée avant de soumettre un produit.",
        SHOP_CREATED: "Boutique créée, elle sera activée après vérification.",
        PRODUCT_CREATED: "Produit enregistré en brouillon.",
        PRODUCT_SUBMITTED: "Produit soumis pour validation.",
        PRODUCT_INCOMPLETE: "Ajoutez au moins une image avant de soumettre le produit.",
        BAD_STATUS: "Ce changement de statut n'est pas possible.",
        IMAGE_HTTPS: "Les images doivent utiliser une adresse https.",
        PRICE_OLD: "Le prix barré doit être supérieur au prix.",
        REJECT_REASON: "Indiquez le motif du refus.",
        VENDOR_CREATED: "Compte vendeur créé.",
        ZONE_OVERLAP: "Un pays ne peut appartenir qu'à une seule zone de livraison.",
        SHOP_REQUESTED: "Demande envoyée, elle sera examinée prochainement.",
        SHOP_RESUBMITTED: "Demande mise à jour et renvoyée pour examen.",
        PRICE_WHOLE: "Dans la devise de votre boutique, les prix doivent être des nombres entiers.",
        IMAGE_HOST: "Cette image n'est pas autorisée.",
        UPLOAD_UNAVAILABLE: "Le téléversement d'images est momentanément indisponible.",
        PAYMENT_ONLINE_REQUIRED: "Pour livrer à l'international, activez au moins un paiement en ligne (carte, virement ou PayPal).",
        SHOP_NOT_READY: "Configurez d'abord la livraison et les paiements de votre boutique avant de soumettre un produit.",
    },

    // ADRESSE DE LIVRAISON
    ADDRESS: {
        NOT_FOUND: "Adresse introuvable.",
        LIMIT: "Vous ne pouvez pas enregistrer plus de 3 adresses.",
        SAVED: "Adresse ajoutée avec succès !",
        UPDATED: "Adresse mise à jour.",
        DELETE: "Adresse supprimée avec succès.",
        DEFAULT_SET: "Adresse par défaut mise à jour.",
    },

    // UPLOAD
    UPLOAD: {
        UNAVAILABLE: "L'envoi d'images n'est pas disponible pour le moment."
    },

    // ERREURS SYSTEM
    ERROR: {
        SERVER: "Une erreur est survenue sur le serveur.",
        REQUEST: "Données envoyées invalides.",
        NOT_FOUND: "Route introuvable.",
    },
}

module.exports = { MESSAGES };