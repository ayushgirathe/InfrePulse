import { useState } from "react";

import {
    AlertCircle,
    Save
} from "lucide-react";

import toast from "react-hot-toast";

import Modal from "../ui/Modal";

import {
    createService,
    updateService
} from "../../services/management.service";

import {
    getErrorMessage
} from "../../services/api";

export default function ServiceForm({
    service,
    onClose,
    onSaved
}) {
    const isEditing = Boolean(service);

    const [form, setForm] = useState({
        name: service?.name || "",

        description: service?.description || "",

        endpoint: service?.endpoint || "",

        checkInterval: service?.checkInterval ?? 60,

        responseTimeThreshold:
            service?.responseTimeThreshold ?? 2000,

        isMonitoring: service?.isMonitoring ?? true
    });

    const [saving, setSaving] = useState(false);

    const [error, setError] = useState("");

    function updateField(event) {
        const {
            name,
            value,
            type,
            checked
        } = event.target;

        setForm(previous => ({
            ...previous,

            [name]: type === "checkbox"
                ? checked
                : value
        }));

        setError("");
    }

    function validateForm() {
        if (!form.name.trim()) {
            return "Service name is required.";
        }

        try {
            const url = new URL(form.endpoint.trim());

            if (
                !["http:", "https:"].includes(url.protocol)
            ) {
                return "Only HTTP and HTTPS URLs are supported.";
            }

            if (
                url.username ||
                url.password ||
                url.hash
            ) {
                return "Endpoint must not contain credentials or fragments.";
            }

            if (
                url.port &&
                url.port !== (
                    url.protocol === "https:"
                        ? "443"
                        : "80"
                )
            ) {
                return "Only standard HTTP and HTTPS ports are supported.";
            }

        } catch {
            return "Enter a valid endpoint URL.";
        }

        const interval = Number(form.checkInterval);

        const threshold = Number(
            form.responseTimeThreshold
        );

        if (
            !Number.isInteger(interval) ||
            interval < 30 ||
            interval > 3600
        ) {
            return "Check interval must be between 30 and 3600 seconds.";
        }

        if (
            !Number.isInteger(threshold) ||
            threshold < 100 ||
            threshold > 30000
        ) {
            return "Latency threshold must be between 100 and 30000 milliseconds.";
        }

        return "";
    }

    async function handleSubmit(event) {
        event.preventDefault();

        if (saving) return;

        const validationError = validateForm();

        if (validationError) {
            setError(validationError);
            return;
        }

        setSaving(true);
        setError("");

        const payload = {
            name: form.name.trim(),

            description: form.description.trim(),

            endpoint: form.endpoint.trim(),

            checkInterval: Number(
                form.checkInterval
            ),

            responseTimeThreshold: Number(
                form.responseTimeThreshold
            ),

            isMonitoring: form.isMonitoring
        };

        let savedService;

        try {
            savedService = isEditing
                ? await updateService(
                    service._id,
                    payload
                )
                : await createService(payload);

        } catch (error) {
            setError(getErrorMessage(error));
            setSaving(false);
            return;
        }

        toast.success(
            isEditing
                ? "Service updated"
                : "Service registered"
        );

        onSaved(savedService);
    }

    return (
        <Modal
            title={
                isEditing
                    ? "Edit service"
                    : "Register service"
            }

            subtitle="Configure an HTTP endpoint for automated monitoring."

            onClose={onClose}

            busy={saving}
        >

            <form
                onSubmit={handleSubmit}
                className="management-form"
            >

                {error && (
                    <div
                        className="management-error"
                        role="alert"
                    >
                        <AlertCircle
                            size={15}
                            className="shrink-0"
                        />

                        {error}
                    </div>
                )}

                <label className="management-field">

                    <span className="technical-label">
                        Service name *
                    </span>

                    <input
                        name="name"
                        className="field-control"
                        placeholder="Payment Gateway API"
                        value={form.name}
                        onChange={updateField}
                        maxLength={100}
                        disabled={saving}
                        required
                    />

                </label>

                <label className="management-field">

                    <span className="technical-label">
                        Endpoint URL *
                    </span>

                    <input
                        type="url"
                        name="endpoint"
                        className="field-control"
                        placeholder="https://example.com/health"
                        value={form.endpoint}
                        onChange={updateField}
                        disabled={saving}
                        required
                    />

                    <span className="text-[10px] text-muted">
                        Public HTTP or HTTPS endpoints only.
                    </span>

                </label>

                <label className="management-field">

                    <span className="technical-label">
                        Description
                    </span>

                    <textarea
                        name="description"
                        className="field-control"
                        placeholder="Optional service description"
                        value={form.description}
                        onChange={updateField}
                        rows={3}
                        maxLength={500}
                        disabled={saving}
                    />

                </label>

                <div className="management-form-grid">

                    <label className="management-field">

                        <span className="technical-label">
                            Check interval (seconds)
                        </span>

                        <input
                            type="number"
                            name="checkInterval"
                            className="field-control"
                            min={30}
                            max={3600}
                            step={1}
                            value={form.checkInterval}
                            onChange={updateField}
                            disabled={saving}
                            required
                        />

                        <span className="text-[10px] text-muted">
                            30–3600 seconds
                        </span>

                    </label>

                    <label className="management-field">

                        <span className="technical-label">
                            Latency threshold (ms)
                        </span>

                        <input
                            type="number"
                            name="responseTimeThreshold"
                            className="field-control"
                            min={100}
                            max={30000}
                            step={1}
                            value={form.responseTimeThreshold}
                            onChange={updateField}
                            disabled={saving}
                            required
                        />

                        <span className="text-[10px] text-muted">
                            100–30000 milliseconds
                        </span>

                    </label>

                </div>

                <label className="flex items-center gap-3 text-sm">

                    <input
                        type="checkbox"
                        name="isMonitoring"
                        checked={form.isMonitoring}
                        onChange={updateField}
                        disabled={saving}
                        className="accent-primary"
                    />

                    Enable automated monitoring

                </label>

                <div className="management-form-actions">

                    <button
                        type="button"
                        className="secondary-button"
                        disabled={saving}
                        onClick={onClose}
                    >
                        Cancel
                    </button>

                    <button
                        type="submit"
                        className="primary-button"
                        disabled={saving}
                    >

                        <Save size={15} />

                        {saving
                            ? "Saving..."
                            : isEditing
                                ? "Save changes"
                                : "Register service"}

                    </button>

                </div>

            </form>

        </Modal>
    );
}