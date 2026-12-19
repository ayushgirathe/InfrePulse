import { useMemo } from "react";

import {
    ArrowDown,
    Server,
    TriangleAlert,
    ShieldCheck
} from "lucide-react";

export default function PropagationTrace({ result }) {
    const layers = useMemo(() => {
        const grouped = new Map();

        for (const service of result.impactedServices) {
            if (!grouped.has(service.depth)) {
                grouped.set(service.depth, []);
            }

            grouped.get(service.depth).push(service);
        }

        return Array.from(grouped.entries())
            .sort((a, b) => a[0] - b[0]);

    }, [result.impactedServices]);

    return (
        <section className="simulation-panel">

            <div className="simulation-panel-heading">

                <div>
                    <h2 className="font-semibold text-sm">
                        Failure propagation trace
                    </h2>

                    <p className="technical-label mt-1">
                        Reverse dependency traversal / BFS
                    </p>
                </div>

                <span className="technical-label">
                    {layers.length} impact layers
                </span>

            </div>

            <div className="propagation-canvas blueprint-grid">

                <div className="propagation-layer">

                    <p className="technical-label text-danger">
                        Depth 00 / Failure origin
                    </p>

                    <div className="propagation-node origin">

                        <TriangleAlert
                            size={19}
                            className="text-danger"
                        />

                        <p className="font-semibold text-sm">
                            {result.failedService.name}
                        </p>

                        <span className="technical-label text-danger">
                            Simulated failure
                        </span>

                    </div>

                </div>

                {layers.map(([depth, services]) => (
                    <div
                        className="propagation-layer"
                        key={depth}
                    >

                        <ArrowDown
                            size={20}
                            className="text-warning"
                        />

                        <p className="technical-label">

                            Depth {String(depth).padStart(2, "0")}

                            {" / "}

                            {depth === 1
                                ? "Direct impact"
                                : "Indirect impact"}

                        </p>

                        <div className="propagation-node-row">

                            {services.map(service => (
                                <div
                                    className="propagation-node impacted"
                                    key={service.serviceId}
                                >

                                    <Server
                                        size={18}
                                        className="text-warning"
                                    />

                                    <p className="font-medium text-sm">
                                        {service.name}
                                    </p>

                                    <span className="technical-label text-warning">
                                        Potential impact
                                    </span>

                                </div>
                            ))}

                        </div>

                    </div>
                ))}

                {layers.length === 0 && (
                    <div className="propagation-empty">

                        <ShieldCheck
                            size={28}
                            className="text-success"
                        />

                        <p className="text-sm font-medium">
                            No dependent services detected
                        </p>

                        <p className="text-xs text-muted">
                            The current dependency graph contains
                            no other services reachable from this
                            failure origin.
                        </p>

                    </div>
                )}

            </div>

            <div className="simulation-panel-footer">
                Services are grouped by their shortest
                reverse-dependency distance from the origin.
                Layer arrows indicate traversal order,
                not individual dependency edges.
            </div>

        </section>
    );
}