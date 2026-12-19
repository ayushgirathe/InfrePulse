import {
    useEffect,
    useState
} from "react";

import { AuthContext } from "./authContextBase.js";

import api from "../services/api.js";

export function AuthProvider({ children }) {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        let active = true;

        const handleUnauthorized = () => {
            setUser(null);
        };

        window.addEventListener(
            "infrapulse:unauthorized",
            handleUnauthorized
        );

        async function initializeAuth() {
            const token = localStorage.getItem(
                "infrapulse_token"
            );

            if (!token) {
                if (active) setLoading(false);
                return;
            }

            try {
                const { data } = await api.get(
                    "/auth/me"
                );

                if (active) {
                    setUser(data.user);
                }

            } catch {
                if (active) {
                    setUser(null);
                }

            } finally {
                if (active) {
                    setLoading(false);
                }
            }
        }

        initializeAuth();

        return () => {
            active = false;

            window.removeEventListener(
                "infrapulse:unauthorized",
                handleUnauthorized
            );
        };
    }, []);

    async function login(credentials) {
        const { data } = await api.post(
            "/auth/login",
            credentials
        );

        localStorage.setItem(
            "infrapulse_token",
            data.token
        );

        setUser(data.user);

        return data.user;
    }

    async function register(details) {
        const { data } = await api.post(
            "/auth/register",
            details
        );

        localStorage.setItem(
            "infrapulse_token",
            data.token
        );

        setUser(data.user);

        return data.user;
    }

    function logout() {
        localStorage.removeItem(
            "infrapulse_token"
        );

        setUser(null);
    }

    return (
        <AuthContext.Provider
            value={{
                user,
                loading,
                login,
                register,
                logout,
                isAuthenticated: Boolean(user)
            }}
        >
            {children}
        </AuthContext.Provider>
    );
}