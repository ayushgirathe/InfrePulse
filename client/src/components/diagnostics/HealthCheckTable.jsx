import { useMemo } from "react";

import StatusIndicator from "../ui/StatusIndicator";

export default function HealthCheckTable({
    history
}) {
    const recentChecks = useMemo(() => {
        return [...history]
            .sort(
                (a, b) =>
                    new Date(b.checkedAt) -
                    new Date(a.checkedAt)
            )
            .slice(0, 10);
    }, [history]);

    return (
        <div className="analytics-table-section">

            <div className="flex items-center
                justify-between gap-2 mb-3">

                <p className="technical-label">
                    Recent health checks
                </p>

                <span className="font-mono
                    text-[10px] text-muted">

                    Latest {recentChecks.length}

                </span>

            </div>

            {recentChecks.length === 0 ? (
                <div className="analytics-empty">

                    No monitoring history available.

                </div>
            ) : (
                <div className="health-table-wrapper">

                    <table className="health-table">

                        <thead>

                            <tr>
                                <th>Time</th>
                                <th>Status</th>
                                <th>HTTP</th>
                                <th>Latency</th>
                                <th>Details</th>
                            </tr>

                        </thead>

                        <tbody>

                            {recentChecks.map(check => (
                                <tr key={check._id}>

                                    <td
                                        title={new Date(
                                            check.checkedAt
                                        ).toLocaleString()}
                                    >

                                        {new Date(
                                            check.checkedAt
                                        ).toLocaleTimeString()}

                                    </td>

                                    <td>

                                        <StatusIndicator
                                            status={check.status}
                                        />

                                    </td>

                                    <td className={
                                        check.statusCode >= 400
                                            ? "text-danger"
                                            : ""
                                    }>

                                        {check.statusCode ?? "—"}

                                    </td>

                                    <td>

                                        {check.responseTime !== null
                                            ? `${check.responseTime}ms`
                                            : "—"}

                                    </td>

                                    <td
                                        title={
                                            check.errorMessage ||
                                            "No error"
                                        }

                                        className="health-table-details"
                                    >

                                        {check.errorMessage ||
                                            "—"}

                                    </td>

                                </tr>
                            ))}

                        </tbody>

                    </table>

                </div>
            )}

        </div>
    );
}