export default function SimulationMetrics({ result }) {
    const metrics = [
        {
            label: "Impacted services",
            value: String(result.totalImpacted)
                .padStart(2, "0"),
            detail: "Excluding failure origin",
            tone: ""
        },
        {
            label: "Direct impact",
            value: String(result.directImpact)
                .padStart(2, "0"),
            detail: "Depth 01",
            tone: "text-warning"
        },
        {
            label: "Indirect impact",
            value: String(result.indirectImpact)
                .padStart(2, "0"),
            detail: "Depth 02 and beyond",
            tone: "text-warning"
        },
        {
            label: "Blast radius",
            value: `${result.blastRadius}%`,
            detail: "Potential network impact",
            tone: "text-danger"
        }
    ];

    return (
        <div className="simulation-metrics">
            {metrics.map(metric => (
                <div
                    className="simulation-metric"
                    key={metric.label}
                >
                    <p className="technical-label">
                        {metric.label}
                    </p>

                    <p className={
                        `simulation-metric-value ${metric.tone}`
                    }>
                        {metric.value}
                    </p>

                    <p className="text-[10px] text-muted">
                        {metric.detail}
                    </p>
                </div>
            ))}
        </div>
    );
}