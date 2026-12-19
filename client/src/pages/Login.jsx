import { useState } from "react";

import {
    Link,
    Navigate
} from "react-router-dom";

import {
    ArrowRight,
    Eye,
    EyeOff,
    AlertCircle
} from "lucide-react";

import AuthLayout from "../layouts/AuthLayout";

import { useAuth } from "../hooks/useAuth";import { getErrorMessage } from "../services/api";

import LoadingIndicator from
    "../components/ui/LoadingIndicator";

export default function Login() {
    const {
        login,
        isAuthenticated,
        loading
    } = useAuth();

    const [form, setForm] = useState({
        email: "",
        password: ""
    });

    const [showPassword, setShowPassword] =
        useState(false);

    const [submitting, setSubmitting] =
        useState(false);

    const [error, setError] = useState("");

    function handleChange(event) {
        setForm(previous => ({
            ...previous,
            [event.target.name]: event.target.value
        }));

        setError("");
    }

    async function handleSubmit(event) {
        event.preventDefault();

        setError("");
        setSubmitting(true);

        try {
            await login(form);

        } catch (error) {
            setError(getErrorMessage(error));

        } finally {
            setSubmitting(false);
        }
    }

    if (loading) {
        return (
            <LoadingIndicator
                fullScreen
                message="Checking session"
            />
        );
    }

    if (isAuthenticated) {
        return <Navigate to="/" replace />;
    }

    return (
        <AuthLayout mode="login">

            <h1 className="text-[42px] font-semibold
                tracking-[-2px] leading-tight">
                Sign in.
            </h1>

            <p className="text-muted text-sm mt-3 mb-9">
                Enter your workspace credentials.
            </p>

            <form
                onSubmit={handleSubmit}
                className="space-y-6"
            >

                {error && (
                    <div
                        role="alert"
                        className="flex items-start gap-3
                        border-l-2 border-danger
                        bg-[#b640320b] p-3
                        text-sm text-danger"
                    >
                        <AlertCircle
                            size={17}
                            className="shrink-0 mt-0.5"
                        />

                        <span>{error}</span>
                    </div>
                )}

                <div>
                    <label
                        htmlFor="email"
                        className="block text-sm
                        font-medium mb-2"
                    >
                        Email address
                    </label>

                    <input
                        id="email"
                        name="email"
                        type="email"
                        autoComplete="email"
                        value={form.email}
                        onChange={handleChange}
                        placeholder="name@example.com"
                        className="field-control"
                        required
                    />
                </div>

                <div>
                    <label
                        htmlFor="password"
                        className="block text-sm
                        font-medium mb-2"
                    >
                        Password
                    </label>

                    <div className="relative">

                        <input
                            id="password"
                            name="password"
                            type={
                                showPassword
                                    ? "text"
                                    : "password"
                            }
                            autoComplete="current-password"
                            value={form.password}
                            onChange={handleChange}
                            placeholder="Enter password"
                            className="field-control pr-12"
                            required
                        />

                        <button
                            type="button"
                            onClick={() =>
                                setShowPassword(value => !value)
                            }
                            aria-label={
                                showPassword
                                    ? "Hide password"
                                    : "Show password"
                            }
                            className="absolute right-3
                            top-1/2 -translate-y-1/2
                            text-muted"
                        >
                            {showPassword
                                ? <EyeOff size={17} />
                                : <Eye size={17} />}
                        </button>

                    </div>
                </div>

                <button
                    type="submit"
                    disabled={submitting}
                    className="primary-button w-full
                    justify-between min-h-[44px]"
                >
                    <span>
                        {submitting
                            ? "Authenticating..."
                            : "Enter workspace"}
                    </span>

                    <ArrowRight size={17} />
                </button>

            </form>

            <div className="mt-8 pt-5
                border-t border-border
                flex flex-wrap items-center
                gap-2 text-sm">

                <span className="text-muted">
                    New workspace?
                </span>

                <Link
                    to="/register"
                    className="text-primary
                    font-semibold hover:underline"
                >
                    Create account
                </Link>

            </div>

        </AuthLayout>
    );
}