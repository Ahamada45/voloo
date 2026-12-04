import { Home, LayoutGrid, ShoppingBasket, Heart, CircleUserRound } from 'lucide-react-native';

export const TABS = [
    { name: 'index', label: 'Accueil', icon: Home },
    { name: 'category', label: 'Catégories', icon: LayoutGrid },
    { name: 'cart', label: 'Panier', icon: ShoppingBasket, badgeKey: 'shopping' },
    { name: 'heart', label: 'Favoris', icon: Heart, badgeKey: 'hearts' },
    { name: 'account', label: 'Voloo', icon: CircleUserRound },
];