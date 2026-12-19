import { useState } from "react";
import { Link, Navigate } from "react-router-dom";

import {
    ArrowRight,
    AlertCircle
} from "lucide-react";

import AuthLayout from "../layouts/AuthLayout";
import LoadingIndicator from
    "../components/ui/LoadingIndicator";

import { useAuth } from "../hooks/useAuth";
import { getErrorMessage } from "../services/api";

const fields = [
    {
        name: "name",
        label: "Full name",
        type: "text",
        placeholder: "Your name",
        autoComplete: "name",
        minLength: 2
    },
    {
        name: "email",
        label: "Email address",
        type: "email",
        placeholder: "name@example.com",
        autoComplete: "email"
    },
    {
        name: "password",
        label: "Password",
        type: "password",
        placeholder: "Minimum 8 characters",
        autoComplete: "new-password",
        minLength: 8
    },
    {
        name: "confirmPassword",
        label: "Confirm password",
        type: "password",
        placeholder: "Repeat password",
        autoComplete: "new-password",
        minLength: 8
    }
];

export default function Register() {
    const {
        register,
        isAuthenticated,
        loading
    } = useAuth();

    const [form, setForm] = useState({
        name: "",
        email: "",
        password: "",
        confirmPassword: ""
    });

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

        if (form.password !== form.confirmPassword) {
            setError("Passwords do not match.");
            return;
        }

        setSubmitting(true);

        try {
            await register({
                name: form.name,
                email: form.email,
                password: form.password
            });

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
        <AuthLayout mode="register">

            <h1 className="text-[38px] font-semibold
                tracking-[-1.8px] leading-tight">
                Create workspace.
            </h1>

            <p className="text-muted text-sm mt-3 mb-7">
                Register an account to begin monitoring.
            </p>

            <form
                onSubmit={handleSubmit}
                className="space-y-4"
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
                            className="shrink-0"
                        />

                        <span>{error}</span>
                    </div>
                )}

                {fields.map(field => (
                    <div key={field.name}>

                        <label
                            htmlFor={field.name}
                            className="block text-sm
                            font-medium mb-2"
                        >
                            {field.label}
                        </label>

                        <input
                            id={field.name}
                            name={field.name}
                            type={field.type}
                            value={form[field.name]}
                            onChange={handleChange}
                            placeholder={field.placeholder}
                            autoComplete={field.autoComplete}
                            minLength={field.minLength}
                            className="field-control"
                            required
                        />

                    </div>
                ))}

                <button
                    type="submit"
                    disabled={submitting}
                    className="primary-button w-full
                    justify-between min-h-[44px] mt-2"
                >
                    <span>
                        {submitting
                            ? "Creating workspace..."
                            : "Create workspace"}
                    </span>

                    <ArrowRight size={17} />
                </button>

            </form>

            <div className="mt-6 pt-5
                border-t border-border
                flex flex-wrap items-center
                gap-2 text-sm">

                <span className="text-muted">
                    Already registered?
                </span>

                <Link
                    to="/login"
                    className="text-primary
                    font-semibold hover:underline"
                >
                    Sign in
                </Link>

            </div>

        </AuthLayout>
    );
}