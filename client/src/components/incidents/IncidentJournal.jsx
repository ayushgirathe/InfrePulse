import {
    useMemo,
    useState
} from "react";

import {
    RefreshCw,
    AlertCircle
} from "lucide-react";

import useIncidents from "../../hooks/useIncidents";

import IncidentList from "./IncidentList";

import IncidentDetails from "./IncidentDetails";

import {
    getIncidentServiceName
} from "../../utils/incidentUtils";

import "../../styles/incidents.css";

export default function IncidentJournal({
    workspace,
    onInspect
}) {
    const {
        incidents,
        loading,
        refreshing,
        error,
        lastSyncedAt,
        refresh
    } = useIncidents();

    const [search, setSearch] = useState("");

    const [statusFilter, setStatusFilter] =
        useState("ALL");

    const [severityFilter, setSeverityFilter] =
        useState("ALL");

    const [selectedId, setSelectedId] =
        useState(null);

    const summary = useMemo(() => {
        return {
            total: incidents.length,

            open: incidents.filter(
                incident =>
                    incident.status === "OPEN"
            ).length,

            resolved: incidents.filter(
                incident =>
                    incident.status === "RESOLVED"
            ).length,

            critical: incidents.filter(
                incident =>
                    incident.severity === "CRITICAL" &&
                    incident.status === "OPEN"
            ).length
        };

    }, [incidents]);

    const filteredIncidents = useMemo(() => {
        const query = search.trim().toLowerCase();

        return incidents
            .filter(incident => {
                const matchesSearch =
                    getIncidentServiceName(incident)
                        .toLowerCase()
                        .includes(query) ||

                    (incident.description || "")
                        .toLowerCase()
                        .includes(query) ||

                    incident._id
                        .toLowerCase()
                        .includes(query);

                const matchesStatus =
                    statusFilter === "ALL" ||
                    incident.status === statusFilter;

                const matchesSeverity =
                    severityFilter === "ALL" ||
                    incident.severity === severityFilter;

                return (
                    matchesSearch &&
                    matchesStatus &&
                    matchesSeverity
                );
            })
            .sort((a, b) =>
                new Date(b.startedAt) -
                new Date(a.startedAt)
            );

    }, [
        incidents,
        search,
        statusFilter,
        severityFilter
    ]);

    const selectedIncident =
        filteredIncidents.find(
            incident =>
                incident._id === selectedId
        ) ||

        filteredIncidents[0] ||

        null;

    const metrics = [
        {
            label: "Recorded incidents",
            value: summary.total,
            color: ""
        },
        {
            label: "Open incidents",
            value: summary.open,
            color: "text-danger"
        },
        {
            label: "Resolved incidents",
            value: summary.resolved,
            color: "text-success"
        },
        {
            label: "Active critical",
            value: summary.critical,
            color: "text-danger"
        }
    ];

    return (
        <section className="incident-journal">

            <header className="incident-journal-header">

                <div>

                    <p className="technical-label">
                        Workspace / Incident investigation
                    </p>

                    <h1 className="text-xl font-semibold mt-1">
                        Incident journal
                    </h1>

                    <p className="text-xs text-muted mt-2">
                        Investigate detected failures,
                        dependency exposure and recovery events.
                    </p>

                </div>

                <button
                    type="button"
                    className="toolbar-button"
                    onClick={refresh}
                    disabled={refreshing}
                >

                    <RefreshCw
                        size={15}
                        className={
                            refreshing
                                ? "animate-spin"
                                : ""
                        }
                    />

                    Synchronize

                </button>

            </header>

            <div className="incident-journal-metrics">

                {metrics.map(metric => (
                    <div
                        className="incident-journal-metric"
                        key={metric.label}
                    >

                        <p className="technical-label">

                            {metric.label}

                        </p>

                        <p
                            className={
                                `incident-metric-value ${
                                    metric.color
                                }`
                            }
                        >

                            {loading
                                ? "—"
                                : String(metric.value)
                                    .padStart(2, "0")}

                        </p>

                    </div>
                ))}

            </div>

            {error && (
                <div
                    className="incident-sync-error"
                    role="alert"
                >

                    <AlertCircle size={16} />

                    <span className="flex-1">

                        {error}

                        {lastSyncedAt &&
                            " Showing last available records."}

                    </span>

                    <button
                        type="button"
                        className="underline"
                        onClick={refresh}
                        disabled={refreshing}
                    >
                        Retry
                    </button>

                </div>
            )}

            <div className="incident-journal-body">

                <IncidentList
                    incidents={filteredIncidents}
                    totalCount={incidents.length}
                    selectedId={selectedIncident?._id}
                    onSelect={setSelectedId}
                    search={search}
                    onSearchChange={setSearch}
                    statusFilter={statusFilter}
                    onStatusChange={setStatusFilter}
                    severityFilter={severityFilter}
                    onSeverityChange={setSeverityFilter}
                    loading={loading}
                />

                <IncidentDetails
                    key={selectedIncident?._id || "empty"}
                    incident={selectedIncident}
                    services={workspace.services}
                    onInspect={onInspect}
                />

            </div>

            <footer className="incident-journal-footer">

                <span>
                    Latest 100 incident records
                </span>

                <span>

                    {refreshing
                        ? "Synchronizing..."
                        : lastSyncedAt
                            ? `Last sync: ${
                                lastSyncedAt
                                    .toLocaleTimeString()
                            }`
                            : "Awaiting synchronization"}

                </span>

            </footer>

        </section>
    );
}