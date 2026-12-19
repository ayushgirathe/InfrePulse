import {
    useEffect,
    useState
} from "react";

import {
    TriangleAlert,
    Server,
    Clock,
    CheckCircle2,
    CircleDot,
    ArrowUpRight,
    Fingerprint
} from "lucide-react";

import SeverityIndicator from "./SeverityIndicator";

import StatusIndicator from "../ui/StatusIndicator";

import {
    formatIncidentDuration,
    formatIncidentDate,
    getIncidentServiceName
} from "../../utils/incidentUtils";

export default function IncidentDetails({
    incident,
    services = [],
    onInspect
}) {
    const [now, setNow] = useState(Date.now());

    const isOpen = incident?.status === "OPEN";

    useEffect(() => {
        if (!isOpen) return;

        const timer = setInterval(() => {
            setNow(Date.now());
        }, 1000);

        return () => clearInterval(timer);

    }, [isOpen, incident?._id]);

    if (!incident) {
        return (
            <div className="incident-detail-empty blueprint-grid">

                <Fingerprint
                    size={48}
                    strokeWidth={1}
                    className="text-primary"
                />

                <h2 className="font-medium">
                    No incident selected
                </h2>

                <p className="text-xs text-muted text-center">
                    Select an incident record to investigate
                    its failure and recovery details.
                </p>

            </div>
        );
    }

    const impactedServices =
        incident.impactedServices?.filter(Boolean) || [];

    const serviceMap = new Map(
        services.map(service => [
            service._id,
            service
        ])
    );

    const originId = incident.serviceId?._id;

    const originService = serviceMap.get(originId);

    const duration = formatIncidentDuration(
        incident.startedAt,
        incident.endedAt,
        now
    );

    return (
        <article className="incident-detail-panel">

            <header className="incident-detail-header">

                <p className="technical-label">
                    Incident investigation
                </p>

                <div className="incident-detail-title">

                    <h2 className="text-xl font-semibold">

                        {getIncidentServiceName(incident)}

                    </h2>

                    {originService && (
                        <button
                            type="button"
                            className="toolbar-button"
                            onClick={() =>
                                onInspect(originId)
                            }
                        >

                            Inspect service

                            <ArrowUpRight size={14} />

                        </button>
                    )}

                </div>

                <div className="incident-detail-status">

                    <SeverityIndicator
                        severity={incident.severity}
                    />

                    <span
                        className={
                            `incident-state ${
                                incident.status.toLowerCase()
                            }`
                        }
                    >
                        {incident.status}
                    </span>

                </div>

                <p className="incident-reference">

                    ID: {incident._id}

                </p>

            </header>

            <div className="incident-detail-content">

                <section className="incident-detail-section">

                    <p className="technical-label">
                        Failure description
                    </p>

                    <div className="incident-description-box">

                        <TriangleAlert
                            size={19}
                            className="text-danger shrink-0"
                        />

                        <p className="text-sm">

                            {incident.description}

                        </p>

                    </div>

                </section>

                <section className="incident-detail-metrics">

                    <div className="incident-detail-metric">

                        <p className="technical-label">
                            {isOpen
                                ? "Elapsed duration"
                                : "Incident duration"}
                        </p>

                        <p className="incident-duration-value">

                            {duration}

                        </p>

                    </div>

                    <div className="incident-detail-metric">

                        <p className="technical-label">
                            Potential impact
                        </p>

                        <p className="incident-duration-value text-warning">

                            {String(
                                impactedServices.length
                            ).padStart(2, "0")}

                        </p>

                    </div>

                </section>

                <section className="incident-detail-section">

                    <div className="incident-section-heading">

                        <h3 className="font-semibold text-sm">
                            Incident metadata
                        </h3>

                    </div>

                    <dl className="incident-metadata">

                        <div>

                            <dt>Detected at</dt>

                            <dd>
                                {formatIncidentDate(
                                    incident.startedAt
                                )}
                            </dd>

                        </div>

                        <div>

                            <dt>Resolved at</dt>

                            <dd>
                                {isOpen
                                    ? "Awaiting recovery"
                                    : formatIncidentDate(
                                        incident.endedAt
                                    )}
                            </dd>

                        </div>

                        <div>

                            <dt>Current service status</dt>

                            <dd>

                                <StatusIndicator
                                    status={
                                        originService?.status ||
                                        incident.serviceId?.status ||
                                        "UNKNOWN"
                                    }
                                    isMonitoring={
                                        originService?.isMonitoring ??
                                        true
                                    }
                                />

                            </dd>

                        </div>

                        <div>

                            <dt>Severity</dt>

                            <dd>
                                {incident.severity}
                            </dd>

                        </div>

                    </dl>

                </section>

                <section className="incident-detail-section">

                    <div className="incident-section-heading">

                        <div>

                            <h3 className="font-semibold text-sm">
                                Potential impact snapshot
                            </h3>

                            <p className="text-xs text-muted mt-1">
                                Dependencies identified when
                                the incident was created.
                            </p>

                        </div>

                    </div>

                    {impactedServices.length === 0 ? (
                        <div className="incident-impact-empty">

                            No remaining impacted-service
                            references are recorded.

                        </div>

                    ) : (
                        <div className="incident-impact-list">

                            {impactedServices.map(service => {
                                const liveService =
                                    serviceMap.get(service._id);

                                return (
                                    <div
                                        className="incident-impact-row"
                                        key={service._id}
                                    >

                                        <Server
                                            size={16}
                                            className="text-muted shrink-0"
                                        />

                                        <div className="min-w-0 flex-1">

                                            <p className="text-sm font-medium truncate">

                                                {service.name}

                                            </p>

                                            <StatusIndicator
                                                status={
                                                    liveService?.status ||
                                                    service.status ||
                                                    "UNKNOWN"
                                                }
                                                isMonitoring={
                                                    liveService?.isMonitoring ??
                                                    true
                                                }
                                            />

                                        </div>

                                        <span className="technical-label text-warning">

                                            {isOpen
                                                ? "AT RISK"
                                                : "WAS AT RISK"}

                                        </span>

                                    </div>
                                );
                            })}

                        </div>
                    )}

                    <p className="text-[11px] text-muted mt-3">

                        Potential impact is not confirmation
                        of an outage. Service names and
                        observed statuses reflect current
                        available service records.

                    </p>

                </section>

                <section className="incident-detail-section">

                    <div className="incident-section-heading">

                        <h3 className="font-semibold text-sm">
                            Incident lifecycle
                        </h3>

                    </div>

                    <div className="incident-lifecycle">

                        <div className="incident-lifecycle-event">

                            <div className="incident-event-icon failure">

                                <CircleDot size={18} />

                            </div>

                            <div>

                                <p className="text-sm font-medium">
                                    Failure detected
                                </p>

                                <p className="text-xs text-muted mt-1">

                                    {formatIncidentDate(
                                        incident.startedAt
                                    )}

                                </p>

                                <p className="text-xs text-muted mt-1">

                                    Monitoring engine created
                                    an incident record.

                                </p>

                            </div>

                        </div>

                        <div className="incident-lifecycle-event">

                            <div
                                className={
                                    `incident-event-icon ${
                                        isOpen
                                            ? "pending"
                                            : "recovered"
                                    }`
                                }
                            >

                                {isOpen
                                    ? <Clock size={18} />
                                    : <CheckCircle2 size={18} />}

                            </div>

                            <div>

                                <p className="text-sm font-medium">

                                    {isOpen
                                        ? "Awaiting recovery"
                                        : "Incident resolved"}

                                </p>

                                <p className="text-xs text-muted mt-1">

                                    {isOpen
                                        ? "Monitoring remains active."
                                        : formatIncidentDate(
                                            incident.endedAt
                                        )}

                                </p>

                            </div>

                        </div>

                    </div>

                </section>

            </div>

        </article>
    );
}