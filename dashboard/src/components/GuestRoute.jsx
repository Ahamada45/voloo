import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";


export default function GuestRoute() {
    const { user, loading } = useAuth();
    const location = useLocation();

    if (loading) return null;
    if (user) return <Navigate to={location.state?.from?.pathname ?? "/"} replace />
    return <Outlet />
}