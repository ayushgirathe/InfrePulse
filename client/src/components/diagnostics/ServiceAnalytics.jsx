import { useState } from "react";

import {
    Activity,
    AlertCircle
} from "lucide-react";

import useServiceAnalytics from
    "../../hooks/useServiceAnalytics";

import LoadingIndicator from
    "../ui/LoadingIndicator";

import ResponseTimeChart from
    "./ResponseTimeChart";

import HealthCheckTimeline from
    "./HealthCheckTimeline";

import HealthCheckTable from
    "./HealthCheckTable";

import "../../styles/diagnostics.css";

function Metric({ label, value, tone = "" }) {
    return (
        <div className="analytics-metric">

            <p className="technical-label">
                {label}
            </p>

            <p className={
                `analytics-metric-value ${tone}`
            }>
                {value}
            </p>

        </div>
    );
}

export default function ServiceAnalytics({
    service
}) {
    const [activeTab, setActiveTab] =
        useState("performance");

    const {
        history,
        stats,
        loading,
        error,
        updatedAt
    } = useServiceAnalytics(service._id);

    const latestCheck = history[0];

    const uptime =
        stats?.uptime !== null &&
        stats?.uptime !== undefined
            ? `${Number(stats.uptime).toFixed(1)}%`
            : "—";

    const averageLatency =
        stats?.averageResponseTime !== null &&
        stats?.averageResponseTime !== undefined
            ? `${Math.round(
                stats.averageResponseTime
            )}ms`
            : "—";

    return (
        <div className="service-analytics">

            <div className="analytics-heading">

                <div className="flex items-center gap-2">

                    <Activity
                        size={14}
                        className="text-primary"
                    />

                    <p className="technical-label">
                        Monitoring analytics
                    </p>

                </div>

                <span className="font-mono
                    text-[10px] text-muted">

                    24H WINDOW

                </span>

            </div>

            {error && (
                <div
                    className="analytics-error"
                    role="alert"
                >

                    <AlertCircle
                        size={14}
                        className="shrink-0"
                    />

                    <span>

                        {error}

                        {updatedAt &&
                            " Showing last available data."}

                    </span>

                </div>
            )}

            {loading ? (
                <div className="py-8">

                    <LoadingIndicator
                        message="Loading analytics"
                    />

                </div>
            ) : (
                <>

                    <div className="analytics-metrics">

                        <Metric
                            label="24h uptime"

                            value={uptime}

                            tone={
                                stats?.uptime === 100
                                    ? "text-success"
                                    : ""
                            }
                        />

                        <Metric
                            label="Avg latency"
                            value={averageLatency}
                        />

                        <Metric
                            label="HTTP status"

                            value={
                                latestCheck?.statusCode ??
                                "—"
                            }

                            tone={
                                latestCheck?.status === "DOWN"
                                    ? "text-danger"
                                    : ""
                            }
                        />

                        <Metric
                            label="Total checks"

                            value={
                                stats?.totalChecks ?? "—"
                            }
                        />

                        <Metric
                            label="Failed checks"

                            value={
                                stats?.downChecks ?? "—"
                            }

                            tone={
                                stats?.downChecks > 0
                                    ? "text-danger"
                                    : ""
                            }
                        />

                        <Metric
                            label="Degraded checks"

                            value={
                                stats?.degradedChecks ?? "—"
                            }

                            tone={
                                stats?.degradedChecks > 0
                                    ? "text-warning"
                                    : ""
                            }
                        />

                    </div>

                    <p className="text-[10px]
                        text-muted mt-2">

                        Uptime is calculated from recorded
                        health check samples.

                    </p>

                    <div className="analytics-tabs">

                        <button
                            type="button"

                            aria-pressed={
                                activeTab === "performance"
                            }

                            className={
                                activeTab === "performance"
                                    ? "analytics-tab active"
                                    : "analytics-tab"
                            }

                            onClick={() =>
                                setActiveTab("performance")
                            }
                        >

                            Performance

                        </button>

                        <button
                            type="button"

                            aria-pressed={
                                activeTab === "history"
                            }

                            className={
                                activeTab === "history"
                                    ? "analytics-tab active"
                                    : "analytics-tab"
                            }

                            onClick={() =>
                                setActiveTab("history")
                            }
                        >

                            Check history

                        </button>

                    </div>

                    {activeTab === "performance" ? (
                        <>

                            <ResponseTimeChart
                                history={history}

                                threshold={
                                    service.responseTimeThreshold
                                }
                            />

                            <HealthCheckTimeline
                                history={history}
                            />

                        </>
                    ) : (
                        <HealthCheckTable
                            history={history}
                        />
                    )}

                    {updatedAt && (
                        <p className="font-mono
                            text-[9px] text-muted mt-4">

                            Analytics synchronized: {
                                updatedAt.toLocaleTimeString()
                            }

                        </p>
                    )}

                </>
            )}

        </div>
    );
}