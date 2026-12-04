import { FeedbackProvider } from "@/context/feedbackContext";
import { AuthProvider } from "@/context/authContext";
import { AddressProvider } from "@/context/addressContext";
import { OrderProvider } from "@/context/orderContext";
import { FavoritesProvider } from "@/context/favoritesContext";
import { CartProvider } from "@/context/cartContext";

export default function AppProviders({ children }) {
    return (
        <FeedbackProvider>
            <AuthProvider>
                <AddressProvider>
                    <OrderProvider>
                        <FavoritesProvider>
                            <CartProvider>
                                {children}
                            </CartProvider>
                        </FavoritesProvider>
                    </OrderProvider>
                </AddressProvider>
            </AuthProvider>
        </FeedbackProvider>
    )
}