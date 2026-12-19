import StatusIndicator from "../ui/StatusIndicator";

export default function ImpactTable({
    impactedServices,
    services = [],
    onInspect
}) {
    const sortedServices = [...impactedServices].sort(
        (a, b) =>
            a.depth - b.depth ||
            a.name.localeCompare(b.name)
    );

    const serviceMap = new Map(
        services.map(service => [
            service._id,
            service
        ])
    );

    return (
        <section className="simulation-panel">

            <div className="simulation-panel-heading">

                <div>

                    <h2 className="font-semibold text-sm">
                        Affected service inventory
                    </h2>

                    <p className="technical-label mt-1">
                        Potential dependency exposure
                    </p>

                </div>

                <span className="technical-label">
                    {sortedServices.length} services
                </span>

            </div>

            {sortedServices.length === 0 ? (
                <div className="p-8 text-center text-sm text-muted">
                    No potentially impacted services.
                </div>
            ) : (
                <div className="impact-table-wrapper">

                    <table className="impact-table">

                        <thead>

                            <tr>
                                <th>Service</th>
                                <th>Observed status</th>
                                <th>Impact type</th>
                                <th>BFS depth</th>
                                <th>Exposure</th>
                            </tr>

                        </thead>

                        <tbody>

                            {sortedServices.map(service => {
                                const liveService =
                                    serviceMap.get(
                                        service.serviceId
                                    );

                                return (
                                    <tr key={service.serviceId}>

                                        <td>

                                            <button
                                                type="button"
                                                className="registry-service-name"
                                                onClick={() =>
                                                    onInspect(
                                                        service.serviceId
                                                    )
                                                }
                                            >
                                                {service.name}
                                            </button>

                                        </td>

                                        <td>

                                            <StatusIndicator
                                                status={
                                                    liveService?.status ??
                                                    service.currentStatus
                                                }

                                                isMonitoring={
                                                    liveService?.isMonitoring ??
                                                    true
                                                }
                                            />

                                        </td>

                                        <td>

                                            <span className="font-mono text-[11px]">

                                                {service.impactType}

                                            </span>

                                        </td>

                                        <td className="font-mono text-xs">

                                            {String(service.depth)
                                                .padStart(2, "0")}

                                        </td>

                                        <td>

                                            <span className="impact-exposure">

                                                POTENTIAL

                                            </span>

                                        </td>

                                    </tr>
                                );
                            })}

                        </tbody>

                    </table>

                </div>
            )}

            <div className="simulation-panel-footer">
                Potential impact does not imply an observed outage.
                Monitored status and simulated exposure are
                independent indicators.
            </div>

        </section>
    );
}