import axios from "axios";

const api = axios.create({
    baseURL:
        import.meta.env.VITE_API_URL ||
        "http://localhost:5000/api",

    timeout: 15000,

    headers: {
        "Content-Type": "application/json"
    }
});

api.interceptors.request.use(config => {
    const token = localStorage.getItem(
        "infrapulse_token"
    );

    if (token) {
        config.headers.Authorization =
            `Bearer ${token}`;
    }

    return config;
});

api.interceptors.response.use(
    response => response,

    error => {
        const url = error.config?.url || "";

        const isPublicAuthRequest =
            url === "/auth/login" ||
            url === "/auth/register";

        if (
            error.response?.status === 401 &&
            !isPublicAuthRequest
        ) {
            localStorage.removeItem(
                "infrapulse_token"
            );

            window.dispatchEvent(
                new Event("infrapulse:unauthorized")
            );
        }

        return Promise.reject(error);
    }
);

export function getErrorMessage(error) {
    if (!error.response) {
        return "Unable to reach the server. Check your connection.";
    }

    return (
        error.response.data?.errors?.[0]?.message ||
        error.response.data?.message ||
        "An unexpected error occurred."
    );
}

export default api;