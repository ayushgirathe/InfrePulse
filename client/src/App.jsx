import {
    BrowserRouter,
    Routes,
    Route,
    Navigate
} from "react-router-dom";

import { Toaster } from "react-hot-toast";

import { AuthProvider } from "./context/AuthProvider.jsx";

import ProtectedRoute from "./components/ProtectedRoute";

import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";

export default function App() {
    return (
        <BrowserRouter>

            <AuthProvider>

                <Toaster
                    position="bottom-right"
                    toastOptions={{
                        style: {
                            background: "#f4f3ed",
                            color: "#292c27",
                            border: "1px solid #bfc2b5",
                            borderRadius: "2px",
                            fontSize: "13px",
                            boxShadow: "none"
                        }
                    }}
                />

                <Routes>

                    <Route
                        path="/login"
                        element={<Login />}
                    />

                    <Route
                        path="/register"
                        element={<Register />}
                    />

                    <Route element={<ProtectedRoute />}>

                        <Route
                            path="/"
                            element={<Dashboard />}
                        />

                    </Route>

                    <Route
                        path="*"
                        element={<Navigate to="/" replace />}
                    />

                </Routes>

            </AuthProvider>

        </BrowserRouter>
    );
}