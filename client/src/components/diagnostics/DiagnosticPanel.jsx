import { useState } from "react";

import {
    Info,
    Server,
    Maximize2,
    Minimize2
} from "lucide-react";

import StatusIndicator from "../ui/StatusIndicator";

import ServiceAnalytics from "./ServiceAnalytics";

export default function DiagnosticPanel({
    service,
    incidents = []
}) {
    const [expanded, setExpanded] = useState(false);
    const activeIncident = service
        ? incidents.find(
            incident =>
                incident.serviceId?._id === service._id
        )
        : null;

    const impactedServices =
        activeIncident?.impactedServices?.filter(Boolean) || [];

    return (
        <section
            className={
                `diagnostic-panel ${
                    expanded ? "diagnostic-expanded" : ""
                }`
            }
        >

            {/* Service Inspector */}

            <div className="diagnostic-section">

                <div className="diagnostic-heading
                    diagnostic-heading-controls">

                    <span>
                        Service inspector
                    </span>

                    <button
                        type="button"

                        title={
                            expanded
                                ? "Collapse inspector"
                                : "Expand inspector"
                        }

                        aria-label={
                            expanded
                                ? "Collapse inspector"
                                : "Expand inspector"
                        }

                        aria-expanded={expanded}

                        className="diagnostic-expand-button"

                        onClick={() =>
                            setExpanded(value => !value)
                        }
                    >

                        {expanded ? (
                            <Minimize2 size={14} />
                        ) : (
                            <Maximize2 size={14} />
                        )}

                    </button>

                </div>

                {!service ? (
                    <div className="diagnostic-content
                        text-muted text-sm flex
                        items-center gap-2">

                        <Info size={16} />

                        Select a service to inspect.

                    </div>
                ) : (
                    <div className="diagnostic-content">

                        <div className="flex flex-wrap
                            items-center gap-3">

                            <h2 className="font-semibold text-lg">
                                {service.name}
                            </h2>

                            <StatusIndicator
                                status={service.status}
                                isMonitoring={service.isMonitoring}
                            />

                        </div>

                        <p
                            title={service.endpoint}
                            className="font-mono text-[11px]
                            text-muted mt-2 truncate"
                        >
                            {service.endpoint}
                        </p>

                        <div className="grid
                            grid-cols-2 xl:grid-cols-3
                            gap-4 mt-5">

                            {/* Check Interval */}

                            <div>
                                <p className="technical-label">
                                    Check interval
                                </p>

                                <p className="font-mono text-lg mt-1">
                                    {service.checkInterval}s
                                </p>
                            </div>

                            {/* Latency Threshold */}

                            <div>
                                <p className="technical-label">
                                    Latency threshold
                                </p>

                                <p className="font-mono text-lg mt-1">
                                    {service.responseTimeThreshold}ms
                                </p>
                            </div>

                            {/* Last Checked */}

                            <div>
                                <p className="technical-label">
                                    Last checked
                                </p>

                                <p className="font-mono text-xs mt-2">
                                    {service.lastCheckedAt
                                        ? new Date(
                                            service.lastCheckedAt
                                        ).toLocaleTimeString()
                                        : "Not checked"}
                                </p>
                            </div>

                        </div>
                        <ServiceAnalytics
                            key={service._id}
                            service={service}
                        />


                    </div>
                )}

            </div>

            {/* Incident Context */}

            <div className="diagnostic-section">

                <div className="diagnostic-heading">
                    Incident context
                </div>

                <div className="diagnostic-content">

                    {!service ? (
                        <p className="text-sm text-muted">
                            No service selected.
                        </p>
                    ) : activeIncident ? (
                        <>

                            {/* Incident Severity */}

                            <p className="font-mono text-xs
                                font-medium text-danger">

                                OPEN INCIDENT /
                                {" "}{activeIncident.severity}

                            </p>

                            {/* Incident Description */}

                            <p className="text-sm text-muted mt-2">
                                {activeIncident.description}
                            </p>

                            {/* Impact Count */}

                            <div className="mt-5 flex
                                items-end gap-3">

                                <span className="font-mono
                                    text-3xl text-danger">

                                    {String(
                                        impactedServices.length
                                    ).padStart(2, "0")}

                                </span>

                                <span className="text-xs
                                    text-muted pb-1">

                                    Potentially impacted services
                                    (incident snapshot)

                                </span>

                            </div>

                            {/* Impacted Services List */}

                            {impactedServices.length > 0 && (
                                <div className="mt-4
                                    border-t border-border pt-3">

                                    <p className="technical-label mb-3">
                                        Potentially impacted services
                                    </p>

                                    <div className="space-y-2">

                                        {impactedServices.map(
                                            impactedService => (
                                                <div
                                                    key={impactedService._id}
                                                    className="flex items-center
                                                    justify-between gap-3
                                                    py-1"
                                                >

                                                    <div className="flex
                                                        items-center gap-2
                                                        min-w-0">

                                                        <Server
                                                            size={13}
                                                            strokeWidth={1.6}
                                                            className="text-muted
                                                            shrink-0"
                                                        />

                                                        <span
                                                            title={impactedService.name}
                                                            className="text-xs
                                                            font-medium truncate"
                                                        >
                                                            {impactedService.name}
                                                        </span>

                                                    </div>

                                                    <span className="font-mono
                                                        text-[10px]
                                                        text-warning shrink-0">

                                                        AT RISK

                                                    </span>

                                                </div>
                                            )
                                        )}

                                    </div>

                                </div>
                            )}

                            {/* No Impacted Services */}

                            {impactedServices.length === 0 && (
                                <p className="text-xs text-muted mt-3">
                                    No dependent services were identified
                                    when this incident was created.
                                </p>
                            )}

                            {/* Incident Timestamp */}

                            <p className="font-mono text-[10px]
                                text-muted mt-4">

                                Started: {
                                    new Date(
                                        activeIncident.startedAt
                                    ).toLocaleString()
                                }

                            </p>

                        </>
                    ) : (
                        <>

                            <p className="text-sm font-medium text-ink">
                                No open incident
                            </p>

                            <p className="text-xs text-muted mt-2">
                                No active incident is recorded
                                for this service.
                            </p>

                        </>
                    )}

                </div>

            </div>

        </section>
    );
}