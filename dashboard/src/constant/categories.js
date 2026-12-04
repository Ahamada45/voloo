import {
    Baby, Book, Car, Dumbbell, Footprints, Gamepad2, Gem, Heart, Home, Laptop,
    Package, Shirt, ShoppingBag, Smartphone, Sofa, Sparkles, Utensils, Watch,
} from "lucide-react";

export const CATEGORY_ICONS = {
    Package, Shirt, Smartphone, Laptop, Home, Sofa, Watch, Footprints, Baby,
    Gamepad2, Book, Car, Dumbbell, Utensils, Gem, Sparkles, Heart, ShoppingBag,
};

export const iconOf = (name) => CATEGORY_ICONS[name] ?? Package;