import { useState } from "react";

import {
    Search,
    ChevronDown,
    Server,
    Plus
} from "lucide-react";

import StatusIndicator from "../ui/StatusIndicator";

export default function ServiceExplorer({
    services,
    summary,
    selectedServiceId,
    onSelectService,
    onManageServices
}) {
    const [search, setSearch] = useState("");
    const [statusFilter, setStatusFilter] =
        useState("ALL");

    const filteredServices = services.filter(service => {
        const query = search.trim().toLowerCase();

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

    const metrics = [
        {
            label: "Healthy",
            value: summary.up,
            color: "text-success"
        },
        {
            label: "Unavailable",
            value: summary.down,
            color: "text-danger"
        },
        {
            label: "Degraded",
            value: summary.degraded,
            color: "text-warning"
        },
        {
            label: "Unknown",
            value: summary.unknown,
            color: "text-muted"
        },
        {
            label: "Paused",
            value: summary.paused,
            color: "text-muted"
        }
    ];

    return (
        <aside className="service-explorer">

            <div className="explorer-heading">

                <h2 className="technical-label
                    font-semibold text-ink">
                    Service explorer
                </h2>

                <button
                    type="button"
                    title="Open service registry"
                    aria-label="Open service registry"
                    onClick={onManageServices}
                    className="management-icon-button"
                >
                    <Plus size={16} />
                </button>

            </div>

            <div className="px-3 pb-3 space-y-2">

                <div className="relative">

                    <Search
                        size={14}
                        className="absolute left-3
                        top-1/2 -translate-y-1/2
                        text-muted"
                    />

                    <input
                        type="search"
                        value={search}
                        onChange={event =>
                            setSearch(event.target.value)
                        }
                        placeholder="Filter services..."
                        aria-label="Search services"
                        className="explorer-search"
                    />

                </div>

                <select
                    value={statusFilter}
                    onChange={event =>
                        setStatusFilter(event.target.value)
                    }
                    aria-label="Filter by service status"
                    className="explorer-select"
                >
                    <option value="ALL">All statuses</option>
                    <option value="UP">Healthy</option>
                    <option value="DOWN">Unavailable</option>
                    <option value="DEGRADED">Degraded</option>
                    <option value="UNKNOWN">Unknown</option>
                    <option value="PAUSED">Paused</option>
                </select>

            </div>

            <div className="px-3 py-3 flex
                items-center gap-2 border-t
                border-border-light">

                <ChevronDown size={13} />

                <span className="technical-label">
                    Registered / {
                        String(filteredServices.length)
                            .padStart(2, "0")
                    }
                </span>

            </div>

            <div className="explorer-list">

                {filteredServices.length === 0 ? (
                    <p className="text-xs text-muted
                        px-4 py-6 leading-relaxed">
                        No services match your filters.
                    </p>
                ) : (
                    filteredServices.map(service => {
                        const selected =
                            selectedServiceId === service._id;

                        return (
                            <button
                                key={service._id}
                                type="button"
                                onClick={() =>
                                    onSelectService(service._id)
                                }
                                aria-pressed={selected}
                                className={
                                    `explorer-service ${
                                        selected
                                            ? "explorer-selected"
                                            : ""
                                    }`
                                }
                            >

                                <Server
                                    size={15}
                                    strokeWidth={1.6}
                                    className="text-muted
                                    shrink-0 mt-1"
                                />

                                <div className="min-w-0
                                    text-left flex-1">

                                    <p className="text-[13px]
                                        font-medium truncate">
                                        {service.name}
                                    </p>

                                    <div className="mt-1">
                                        <StatusIndicator
                                            status={service.status}
                                            isMonitoring={
                                                service.isMonitoring
                                            }
                                        />
                                    </div>

                                </div>

                            </button>
                        );
                    })
                )}

            </div>

            <section className="explorer-summary">

                <h3 className="technical-label mb-4">
                    Monitoring summary
                </h3>

                <div className="space-y-3">

                    {metrics.map(metric => (
                        <div
                            key={metric.label}
                            className="flex items-center
                            justify-between text-xs"
                        >

                            <span className={metric.color}>
                                {metric.label}
                            </span>

                            <span className={
                                `font-mono tabular-nums
                                ${metric.color}`
                            }>
                                {String(metric.value)
                                    .padStart(2, "0")}
                            </span>

                        </div>
                    ))}

                </div>

            </section>

        </aside>
    );
}