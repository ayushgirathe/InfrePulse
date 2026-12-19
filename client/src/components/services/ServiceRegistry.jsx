import {
    useMemo,
    useState
} from "react";

import {
    Plus,
    Search,
    Pencil,
    Trash2,
    Pause,
    Play,
    Server,
    RefreshCw,
    Network
} from "lucide-react";

import toast from "react-hot-toast";

import StatusIndicator from "../ui/StatusIndicator";

import Modal from "../ui/Modal";

import LoadingIndicator from "../ui/LoadingIndicator";

import ServiceForm from "./ServiceForm";

import DependencyManager from "./DependencyManager";

import {
    deleteService,
    toggleMonitoring
} from "../../services/management.service";

import {
    getErrorMessage
} from "../../services/api";

import "../../styles/management.css";

export default function ServiceRegistry({
    workspace,
    onInspect
}) {
    const [activeTab, setActiveTab] =
        useState("services");

    const [search, setSearch] = useState("");

    const [statusFilter, setStatusFilter] =
        useState("ALL");

    const [formOpen, setFormOpen] = useState(false);

    const [editingService, setEditingService] =
        useState(null);

    const [deleteTarget, setDeleteTarget] =
        useState(null);

    const [busyId, setBusyId] = useState(null);

    const { services, summary } = workspace;

    const filteredServices = useMemo(() => {
        const query = search.trim().toLowerCase();

        return services.filter(service => {
            const matchesSearch =
                service.name.toLowerCase().includes(query) ||
                service.endpoint.toLowerCase().includes(query);

            const effectiveStatus = service.isMonitoring
                ? service.status
                : "PAUSED";

            const matchesStatus =
                statusFilter === "ALL" ||
                effectiveStatus === statusFilter;

            return matchesSearch && matchesStatus;
        });

    }, [services, search, statusFilter]);

    function openCreateForm() {
        setEditingService(null);
        setFormOpen(true);
    }

    function openEditForm(service) {
        setEditingService(service);
        setFormOpen(true);
    }

    async function handleSaved(service) {
        setFormOpen(false);
        setEditingService(null);

        await workspace.refresh();

        if (service?._id) {
            workspace.setSelectedServiceId(
                service._id
            );
        }
    }

    async function handleToggle(service) {
        if (busyId) return;

        setBusyId(service._id);

        try {
            await toggleMonitoring(
                service._id,
                !service.isMonitoring
            );

            toast.success(
                service.isMonitoring
                    ? "Monitoring paused"
                    : "Monitoring resumed"
            );

            await workspace.refresh();

        } catch (error) {
            toast.error(getErrorMessage(error));

        } finally {
            setBusyId(null);
        }
    }

    async function handleDelete() {
        if (!deleteTarget || busyId) return;

        setBusyId(deleteTarget._id);

        try {
            await deleteService(deleteTarget._id);

        } catch (error) {
            toast.error(getErrorMessage(error));
            setBusyId(null);
            return;
        }

        toast.success("Service deleted");

        setDeleteTarget(null);

        await workspace.refresh();

        setBusyId(null);
    }

    return (
        <section className="management-page">

            <div className="management-page-header">

                <div>

                    <p className="technical-label">
                        Workspace / Configuration
                    </p>

                    <h1 className="text-xl font-semibold mt-1">
                        Service registry
                    </h1>

                    <p className="text-xs text-muted mt-2">
                        Manage monitored endpoints and
                        infrastructure dependencies.
                    </p>

                </div>

                <button
                    type="button"
                    className="topology-tool-button"
                    disabled={workspace.refreshing}
                    onClick={workspace.refresh}
                >

                    <RefreshCw
                        size={14}
                        className={
                            workspace.refreshing
                                ? "animate-spin"
                                : ""
                        }
                    />

                    Synchronize

                </button>

            </div>

            <div className="management-page-content">

                <div className="registry-metrics">

                    {[
                        {
                            label: "Registered",
                            value: summary.total,
                            tone: ""
                        },
                        {
                            label: "Healthy",
                            value: summary.up,
                            tone: "text-success"
                        },
                        {
                            label: "Unavailable",
                            value: summary.down,
                            tone: "text-danger"
                        },
                        {
                            label: "Degraded",
                            value: summary.degraded,
                            tone: "text-warning"
                        },
                        {
                            label: "Unknown",
                            value: summary.unknown,
                            tone: "text-muted"
                        },
                        {
                            label: "Paused",
                            value: summary.paused,
                            tone: "text-muted"
                        }
                    ].map(metric => (
                        <div
                            key={metric.label}
                            className="registry-metric"
                        >

                            <p className="technical-label">
                                {metric.label}
                            </p>

                            <p className={
                                `registry-metric-value ${metric.tone}`
                            }>

                                {String(
                                    metric.value ?? 0
                                ).padStart(2, "0")}

                            </p>

                        </div>
                    ))}

                </div>

                <div className="management-tabs">

                    <button
                        type="button"

                        aria-pressed={
                            activeTab === "services"
                        }

                        className={
                            activeTab === "services"
                                ? "management-tab active"
                                : "management-tab"
                        }

                        onClick={() =>
                            setActiveTab("services")
                        }
                    >

                        <Server size={15} />

                        Services

                    </button>

                    <button
                        type="button"

                        aria-pressed={
                            activeTab === "dependencies"
                        }

                        className={
                            activeTab === "dependencies"
                                ? "management-tab active"
                                : "management-tab"
                        }

                        onClick={() =>
                            setActiveTab("dependencies")
                        }
                    >

                        <Network size={15} />

                        Dependencies

                    </button>

                </div>

                {activeTab === "dependencies" ? (
                    <DependencyManager
                        services={services}
                        onChanged={workspace.refresh}
                    />
                ) : (
                    <>

                        <div className="registry-toolbar">

                            <div className="registry-search">

                                <Search size={15} />

                                <input
                                    aria-label="Search services"
                                    className="field-control"
                                    placeholder="Search services..."
                                    value={search}
                                    onChange={event =>
                                        setSearch(event.target.value)
                                    }
                                />

                            </div>

                            <select
                                aria-label="Filter service status"
                                className="field-control registry-filter"
                                value={statusFilter}
                                onChange={event =>
                                    setStatusFilter(event.target.value)
                                }
                            >

                                <option value="ALL">
                                    All statuses
                                </option>

                                <option value="UP">
                                    Healthy
                                </option>

                                <option value="DOWN">
                                    Unavailable
                                </option>

                                <option value="DEGRADED">
                                    Degraded
                                </option>

                                <option value="UNKNOWN">
                                    Unknown
                                </option>

                                <option value="PAUSED">
                                    Paused
                                </option>

                            </select>

                            <button
                                type="button"
                                className="primary-button"
                                onClick={openCreateForm}
                            >

                                <Plus size={16} />

                                Register service

                            </button>

                        </div>

                        {workspace.loading ? (
                            <LoadingIndicator
                                message="Loading services"
                            />
                        ) : filteredServices.length === 0 ? (
                            <div className="management-empty">

                                <Server
                                    size={34}
                                    strokeWidth={1}
                                />

                                <p className="font-medium">

                                    {services.length === 0
                                        ? "No services registered"
                                        : "No matching services"}

                                </p>

                                <p className="text-xs text-muted">

                                    {services.length === 0
                                        ? "Register your first monitored endpoint."
                                        : "Try a different search or filter."}

                                </p>

                            </div>
                        ) : (
                            <div className="registry-table-wrapper">

                                <table className="registry-table">

                                    <thead>

                                        <tr>
                                            <th>Service</th>
                                            <th>Status</th>
                                            <th>Interval</th>
                                            <th>Threshold</th>
                                            <th>Actions</th>
                                        </tr>

                                    </thead>

                                    <tbody>

                                        {filteredServices.map(
                                            service => (
                                                <tr key={service._id}>

                                                    <td>

                                                        <button
                                                            type="button"
                                                            className="registry-service-name"
                                                            onClick={() =>
                                                                onInspect(service._id)
                                                            }
                                                        >
                                                            {service.name}
                                                        </button>

                                                        <p
                                                            title={service.endpoint}
                                                            className="registry-endpoint"
                                                        >
                                                            {service.endpoint}
                                                        </p>

                                                    </td>

                                                    <td>

                                                        <StatusIndicator
                                                            status={service.status}
                                                            isMonitoring={
                                                                service.isMonitoring
                                                            }
                                                        />

                                                    </td>

                                                    <td className="font-mono text-xs">

                                                        {service.checkInterval}s

                                                    </td>

                                                    <td className="font-mono text-xs">

                                                        {service.responseTimeThreshold}ms

                                                    </td>

                                                    <td>

                                                        <div className="registry-actions">

                                                            <button
                                                                type="button"
                                                                title="Edit service"
                                                                aria-label={`Edit ${service.name}`}
                                                                className="management-icon-button"
                                                                disabled={Boolean(busyId)}
                                                                onClick={() =>
                                                                    openEditForm(service)
                                                                }
                                                            >
                                                                <Pencil size={15} />
                                                            </button>

                                                            <button
                                                                type="button"
                                                                title={
                                                                    service.isMonitoring
                                                                        ? "Pause monitoring"
                                                                        : "Resume monitoring"
                                                                }
                                                                aria-label={
                                                                    service.isMonitoring
                                                                        ? `Pause ${service.name}`
                                                                        : `Resume ${service.name}`
                                                                }
                                                                className="management-icon-button"
                                                                disabled={Boolean(busyId)}
                                                                onClick={() =>
                                                                    handleToggle(service)
                                                                }
                                                            >

                                                                {service.isMonitoring
                                                                    ? <Pause size={15} />
                                                                    : <Play size={15} />}

                                                            </button>

                                                            <button
                                                                type="button"
                                                                title="Delete service"
                                                                aria-label={`Delete ${service.name}`}
                                                                className="management-icon-button danger"
                                                                disabled={Boolean(busyId)}
                                                                onClick={() =>
                                                                    setDeleteTarget(service)
                                                                }
                                                            >
                                                                <Trash2 size={15} />
                                                            </button>

                                                        </div>

                                                    </td>

                                                </tr>
                                            )
                                        )}

                                    </tbody>

                                </table>

                            </div>
                        )}

                        <p className="technical-label mt-4">

                            Showing {filteredServices.length}
                            {" "}of {services.length} services

                        </p>

                    </>
                )}

            </div>

            {formOpen && (
                <ServiceForm
                    key={editingService?._id || "new"}

                    service={editingService}

                    onClose={() => {
                        setFormOpen(false);
                        setEditingService(null);
                    }}

                    onSaved={handleSaved}
                />
            )}

            {deleteTarget && (
                <Modal
                    title="Delete service"

                    busy={Boolean(busyId)}

                    onClose={() =>
                        setDeleteTarget(null)
                    }
                >

                    <p className="text-sm">

                        Permanently delete{" "}

                        <strong>
                            {deleteTarget.name}
                        </strong>?

                    </p>

                    <div className="management-delete-warning">

                        <p className="font-medium text-sm">
                            This action cannot be undone.
                        </p>

                        <p className="text-xs mt-2">
                            Associated dependencies, monitoring
                            history and incidents belonging to
                            this service will also be removed.
                        </p>

                    </div>

                    <div className="management-form-actions">

                        <button
                            type="button"
                            className="secondary-button"
                            disabled={Boolean(busyId)}
                            onClick={() =>
                                setDeleteTarget(null)
                            }
                        >
                            Cancel
                        </button>

                        <button
                            type="button"
                            className="danger-button"
                            disabled={Boolean(busyId)}
                            onClick={handleDelete}
                        >

                            {busyId
                                ? "Deleting..."
                                : "Delete service"}

                        </button>

                    </div>

                </Modal>
            )}

        </section>
    );
}