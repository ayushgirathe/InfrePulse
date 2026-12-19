import {
    Search,
    TriangleAlert
} from "lucide-react";

import SeverityIndicator from "./SeverityIndicator";

import LoadingIndicator from "../ui/LoadingIndicator";

import {
    formatIncidentDate,
    getIncidentServiceName
} from "../../utils/incidentUtils";

export default function IncidentList({
    incidents,
    totalCount,
    selectedId,
    onSelect,
    search,
    onSearchChange,
    statusFilter,
    onStatusChange,
    severityFilter,
    onSeverityChange,
    loading
}) {
    return (
        <aside className="incident-list-panel">

            <div className="incident-list-controls">

                <p className="technical-label">
                    Incident records
                </p>

                <div className="incident-search">

                    <Search size={15} />

                    <input
                        type="search"
                        className="field-control"
                        placeholder="Search incidents..."
                        aria-label="Search incidents"
                        value={search}
                        onChange={event =>
                            onSearchChange(
                                event.target.value
                            )
                        }
                    />

                </div>

                <div className="incident-status-filters">

                    {["ALL", "OPEN", "RESOLVED"].map(
                        status => (
                            <button
                                key={status}
                                type="button"
                                aria-pressed={
                                    statusFilter === status
                                }
                                className={
                                    statusFilter === status
                                        ? "active"
                                        : ""
                                }
                                onClick={() =>
                                    onStatusChange(status)
                                }
                            >
                                {status}
                            </button>
                        )
                    )}

                </div>

                <select
                    className="field-control"
                    aria-label="Filter incident severity"
                    value={severityFilter}
                    onChange={event =>
                        onSeverityChange(
                            event.target.value
                        )
                    }
                >
                    <option value="ALL">
                        All severities
                    </option>

                    <option value="CRITICAL">
                        Critical
                    </option>

                    <option value="HIGH">
                        High
                    </option>

                    <option value="MEDIUM">
                        Medium
                    </option>

                    <option value="LOW">
                        Low
                    </option>

                </select>

            </div>

            <div className="incident-list-count">

                Showing {incidents.length} of {totalCount}

            </div>

            <div className="incident-list-scroll">

                {loading ? (
                    <div className="p-6">

                        <LoadingIndicator
                            message="Loading incidents"
                        />

                    </div>

                ) : incidents.length === 0 ? (
                    <div className="incident-list-empty">

                        <TriangleAlert
                            size={28}
                            strokeWidth={1}
                        />

                        <p className="text-sm">
                            No matching incidents
                        </p>

                        <p className="text-xs text-muted">
                            Adjust your filters or wait for
                            monitoring events.
                        </p>

                    </div>

                ) : (
                    incidents.map(incident => (
                        <button
                            key={incident._id}
                            type="button"
                            aria-pressed={
                                selectedId === incident._id
                            }
                            className={
                                `incident-list-item ${
                                    selectedId === incident._id
                                        ? "selected"
                                        : ""
                                }`
                            }
                            onClick={() =>
                                onSelect(incident._id)
                            }
                        >

                            <div className="incident-list-top">

                                <SeverityIndicator
                                    severity={
                                        incident.severity
                                    }
                                />

                                <span
                                    className={
                                        `incident-state ${
                                            incident.status
                                                .toLowerCase()
                                        }`
                                    }
                                >
                                    {incident.status}
                                </span>

                            </div>

                            <p className="incident-service-name">

                                {getIncidentServiceName(
                                    incident
                                )}

                            </p>

                            <p className="incident-list-description">

                                {incident.description}

                            </p>

                            <div className="incident-list-meta">

                                <span>
                                    {
                                        incident.impactedServices
                                            ?.filter(Boolean)
                                            .length || 0
                                    }
                                    {" "}impacted
                                </span>

                                <span>
                                    {formatIncidentDate(
                                        incident.startedAt
                                    )}
                                </span>

                            </div>

                        </button>
                    ))
                )}

            </div>

        </aside>
    );
}