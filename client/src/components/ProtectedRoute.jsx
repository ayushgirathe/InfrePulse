import {
    Navigate,
    Outlet
} from "react-router-dom";

import { useAuth } from "../hooks/useAuth";
import LoadingIndicator from "./ui/LoadingIndicator";

export default function ProtectedRoute() {
    const {
        isAuthenticated,
        loading
    } = useAuth();

    if (loading) {
        return (
            <LoadingIndicator
                fullScreen
                message="Verifying workspace access"
            />
        );
    }

    if (!isAuthenticated) {
        return <Navigate to="/login" replace />;
    }

    return <Outlet />;
}