import { useEffect } from "react";
import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import * as SplashScreen from "expo-splash-screen";
import AppProviders from "@/context/AppProviders";
import { useAuth } from "@/context/authContext";
import { preloadCountries } from "@/hooks/useCountries";
import { preloadCurrencies } from "@/services/currencies";

SplashScreen.preventAutoHideAsync().catch(() => { });

function Gate() {
    const { ready } = useAuth();

    useEffect(() => {
        if (ready) SplashScreen.hideAsync().catch(() => { });
    }, [ready]);

    if (!ready) return null;

    return (
        <>
            <StatusBar style="dark" animated />
            <Stack screenOptions={{ headerShown: false }} />
        </>
    );
}

export default function RootLayout() {
    useEffect(() => {
        preloadCountries();
        preloadCurrencies();
    }, []);

    return (
        <AppProviders>
            <Gate />
        </AppProviders>
    );
}