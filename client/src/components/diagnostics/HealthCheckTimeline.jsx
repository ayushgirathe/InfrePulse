import { useMemo } from "react";

const statusColors = {
    UP: "#397451",
    DEGRADED: "#ac762d",
    DOWN: "#b64032"
};

export default function HealthCheckTimeline({
    history
}) {
    const checks = useMemo(() => {
        return [...history]
            .sort(
                (a, b) =>
                    new Date(a.checkedAt) -
                    new Date(b.checkedAt)
            )
            .slice(-40);
    }, [history]);

    return (
        <div className="analytics-timeline-section">

            <div className="flex items-center
                justify-between gap-2 mb-3">

                <p className="technical-label">
                    Health check timeline
                </p>

                <span className="font-mono
                    text-[10px] text-muted">

                    Latest {checks.length}

                </span>

            </div>

            {checks.length === 0 ? (
                <div className="analytics-empty">

                    No health checks recorded.

                </div>
            ) : (
                <div className="health-timeline">

                    {checks.map(check => {
                        const timestamp = new Date(
                            check.checkedAt
                        ).toLocaleString();

                        const responseTime =
                            check.responseTime !== null
                                ? `${check.responseTime}ms`
                                : "No response";

                        const description = [
                            check.status,
                            timestamp,
                            responseTime
                        ].join(" | ");

                        return (
                            <div
                                key={check._id}

                                className="health-timeline-block"

                                style={{
                                    backgroundColor:
                                        statusColors[
                                            check.status
                                        ] || "#92978a"
                                }}

                                title={description}

                                role="img"

                                aria-label={description}
                            />
                        );
                    })}

                </div>
            )}

            <div className="flex flex-wrap
                items-center justify-between
                gap-3 mt-3">

                <div className="flex flex-wrap
                    items-center gap-3">

                    <span className="timeline-legend">

                        <span
                            style={{
                                background: "#397451"
                            }}
                        />

                        Healthy

                    </span>

                    <span className="timeline-legend">

                        <span
                            style={{
                                background: "#ac762d"
                            }}
                        />

                        Degraded

                    </span>

                    <span className="timeline-legend">

                        <span
                            style={{
                                background: "#b64032"
                            }}
                        />

                        Down

                    </span>

                </div>

                <span className="font-mono
                    text-[9px] text-muted">

                    Oldest → Latest

                </span>

            </div>

        </div>
    );
}