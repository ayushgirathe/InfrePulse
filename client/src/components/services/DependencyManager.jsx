import {
    useEffect,
    useState
} from "react";

import {
    Plus,
    Trash2,
    ArrowRight,
    AlertCircle,
    Network
} from "lucide-react";

import toast from "react-hot-toast";

import Modal from "../ui/Modal";

import LoadingIndicator from "../ui/LoadingIndicator";

import StatusIndicator from "../ui/StatusIndicator";

import {
    fetchDependencies,
    createDependency,
    deleteDependency
} from "../../services/management.service";

import {
    getErrorMessage
} from "../../services/api";

export default function DependencyManager({
    services,
    onChanged
}) {
    const [dependencies, setDependencies] =
        useState([]);

    const [loading, setLoading] = useState(true);

    const [error, setError] = useState("");

    const [formOpen, setFormOpen] = useState(false);

    const [source, setSource] = useState("");

    const [target, setTarget] = useState("");

    const [formError, setFormError] = useState("");

    const [saving, setSaving] = useState(false);

    const [deleteTarget, setDeleteTarget] =
        useState(null);

    const [revision, setRevision] = useState(0);

    useEffect(() => {
        let active = true;

        async function loadDependencies() {
            setLoading(true);
            setError("");

            try {
                const data = await fetchDependencies();

                if (active) {
                    setDependencies(data);
                }

            } catch (error) {
                if (active) {
                    setError(getErrorMessage(error));
                }

            } finally {
                if (active) {
                    setLoading(false);
                }
            }
        }

        loadDependencies();

        return () => {
            active = false;
        };

    }, [revision]);

    const sourceService = services.find(
        service => service._id === source
    );

    const targetService = services.find(
        service => service._id === target
    );

    function openForm() {
        setSource("");
        setTarget("");
        setFormError("");
        setFormOpen(true);
    }

    async function handleCreate(event) {
        event.preventDefault();

        if (saving) return;

        if (!source || !target) {
            setFormError("Select both services.");
            return;
        }

        if (source === target) {
            setFormError(
                "A service cannot depend on itself."
            );
            return;
        }

        const duplicate = dependencies.some(
            dependency =>
                dependency.sourceService?._id === source &&
                dependency.targetService?._id === target
        );

        if (duplicate) {
            setFormError(
                "This dependency already exists."
            );
            return;
        }

        setSaving(true);
        setFormError("");

        try {
            await createDependency({
                sourceService: source,
                targetService: target
            });

        } catch (error) {
            setFormError(getErrorMessage(error));
            setSaving(false);
            return;
        }

        toast.success("Dependency created");

        setFormOpen(false);
        setSaving(false);

        setRevision(value => value + 1);

        onChanged();
    }

    async function handleDelete() {
        if (!deleteTarget || saving) return;

        setSaving(true);

        try {
            await deleteDependency(
                deleteTarget._id
            );

        } catch (error) {
            toast.error(getErrorMessage(error));
            setSaving(false);
            return;
        }

        toast.success("Dependency removed");

        setDeleteTarget(null);
        setSaving(false);

        setRevision(value => value + 1);

        onChanged();
    }

    return (
        <div className="dependency-manager">

            <div className="management-section-heading">

                <div>

                    <h2 className="text-lg font-semibold">
                        Dependency relationships
                    </h2>

                    <p className="text-xs text-muted mt-1">
                        Define how services rely on each other.
                    </p>

                </div>

                <button
                    type="button"
                    className="primary-button"
                    onClick={openForm}
                    disabled={
                        services.length < 2 || loading
                    }
                >

                    <Plus size={16} />

                    Add dependency

                </button>

            </div>

            {error && (
                <div
                    className="management-error"
                    role="alert"
                >

                    <AlertCircle size={15} />

                    <span>{error}</span>

                    <button
                        type="button"
                        className="underline ml-auto"
                        onClick={() =>
                            setRevision(value => value + 1)
                        }
                    >
                        Retry
                    </button>

                </div>
            )}

            {loading ? (
                <LoadingIndicator
                    message="Loading dependencies"
                />
            ) : dependencies.length === 0 ? (
                <div className="management-empty">

                    <Network size={32} strokeWidth={1} />

                    <p className="font-medium">
                        No dependency relationships
                    </p>

                    <p className="text-xs text-muted">
                        Add relationships to enable failure
                        impact analysis.
                    </p>

                </div>
            ) : (
                <div className="dependency-list">

                    {dependencies.map(dependency => {
                        const sourceNode =
                            services.find(service =>
                                service._id ===
                                dependency.sourceService?._id
                            ) || dependency.sourceService;

                        const targetNode =
                            services.find(service =>
                                service._id ===
                                dependency.targetService?._id
                            ) || dependency.targetService;

                        return (
                            <div
                                className="dependency-row"
                                key={dependency._id}
                            >

                                <div className="dependency-service">

                                    <p className="font-medium text-sm">
                                        {sourceNode?.name ||
                                            "Unavailable service"}
                                    </p>

                                    {sourceNode && (
                                        <StatusIndicator
                                            status={sourceNode.status}
                                            isMonitoring={
                                                sourceNode.isMonitoring
                                            }
                                        />
                                    )}

                                </div>

                                <div className="dependency-direction">

                                    <span className="technical-label">
                                        Depends on
                                    </span>

                                    <ArrowRight size={22} />

                                </div>

                                <div className="dependency-service">

                                    <p className="font-medium text-sm">
                                        {targetNode?.name ||
                                            "Unavailable service"}
                                    </p>

                                    {targetNode && (
                                        <StatusIndicator
                                            status={targetNode.status}
                                            isMonitoring={
                                                targetNode.isMonitoring
                                            }
                                        />
                                    )}

                                </div>

                                <button
                                    type="button"
                                    className="management-icon-button danger"
                                    title="Remove dependency"
                                    aria-label="Remove dependency"
                                    disabled={saving}
                                    onClick={() =>
                                        setDeleteTarget(dependency)
                                    }
                                >
                                    <Trash2 size={16} />
                                </button>

                            </div>
                        );
                    })}

                </div>
            )}

            <p className="technical-label mt-4">
                {dependencies.length} directed relationships
            </p>

            {formOpen && (
                <Modal
                    title="Add dependency"

                    subtitle="A source service depends on a target service."

                    busy={saving}

                    onClose={() => setFormOpen(false)}
                >

                    <form
                        className="management-form"
                        onSubmit={handleCreate}
                    >

                        {formError && (
                            <div
                                className="management-error"
                                role="alert"
                            >
                                {formError}
                            </div>
                        )}

                        <label className="management-field">

                            <span className="technical-label">
                                Dependent service (source)
                            </span>

                            <select
                                className="field-control"
                                value={source}
                                disabled={saving}
                                required
                                onChange={event => {
                                    const value =
                                        event.target.value;

                                    setSource(value);

                                    if (value === target) {
                                        setTarget("");
                                    }

                                    setFormError("");
                                }}
                            >

                                <option value="">
                                    Select source service
                                </option>

                                {services.map(service => (
                                    <option
                                        key={service._id}
                                        value={service._id}
                                    >
                                        {service.name}
                                    </option>
                                ))}

                            </select>

                        </label>

                        <div className="text-center
                            technical-label">

                            Depends on

                        </div>

                        <label className="management-field">

                            <span className="technical-label">
                                Required service (target)
                            </span>

                            <select
                                className="field-control"
                                value={target}
                                disabled={saving}
                                required
                                onChange={event => {
                                    setTarget(event.target.value);
                                    setFormError("");
                                }}
                            >

                                <option value="">
                                    Select target service
                                </option>

                                {services
                                    .filter(service =>
                                        service._id !== source
                                    )
                                    .map(service => (
                                        <option
                                            key={service._id}
                                            value={service._id}
                                        >
                                            {service.name}
                                        </option>
                                    ))}

                            </select>

                        </label>

                        {sourceService && targetService && (
                            <div className="dependency-explanation">

                                If <strong>{targetService.name}</strong>
                                {" "}fails,{" "}
                                <strong>{sourceService.name}</strong>
                                {" "}may be impacted.

                            </div>
                        )}

                        <div className="management-form-actions">

                            <button
                                type="button"
                                className="secondary-button"
                                disabled={saving}
                                onClick={() => setFormOpen(false)}
                            >
                                Cancel
                            </button>

                            <button
                                type="submit"
                                className="primary-button"
                                disabled={
                                    saving ||
                                    !source ||
                                    !target
                                }
                            >
                                {saving
                                    ? "Creating..."
                                    : "Create dependency"}
                            </button>

                        </div>

                    </form>

                </Modal>
            )}

            {deleteTarget && (
                <Modal
                    title="Remove dependency"

                    onClose={() => setDeleteTarget(null)}

                    busy={saving}
                >

                    <p className="text-sm">

                        Remove the relationship between{" "}

                        <strong>
                            {deleteTarget.sourceService?.name}
                        </strong>

                        {" "}and{" "}

                        <strong>
                            {deleteTarget.targetService?.name}
                        </strong>?

                    </p>

                    <p className="text-xs text-muted mt-3">
                        Future failure simulations will use
                        the updated dependency graph.
                        Existing incident snapshots will
                        remain unchanged.
                    </p>

                    <div className="management-form-actions">

                        <button
                            type="button"
                            className="secondary-button"
                            disabled={saving}
                            onClick={() => setDeleteTarget(null)}
                        >
                            Cancel
                        </button>

                        <button
                            type="button"
                            className="danger-button"
                            disabled={saving}
                            onClick={handleDelete}
                        >
                            {saving
                                ? "Removing..."
                                : "Remove dependency"}
                        </button>

                    </div>

                </Modal>
            )}

        </div>
    );
}