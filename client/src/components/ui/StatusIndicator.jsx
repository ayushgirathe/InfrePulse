const statusConfig = {
    UP: {
        color: "#397451",
        label: "UP",
        shape: "circle"
    },

    DOWN: {
        color: "#b64032",
        label: "DOWN",
        shape: "square"
    },

    DEGRADED: {
        color: "#ac762d",
        label: "DEGRADED",
        shape: "triangle"
    },

    UNKNOWN: {
        color: "#69705f",
        label: "UNKNOWN",
        shape: "ring"
    },

    PAUSED: {
        color: "#69705f",
        label: "PAUSED",
        shape: "pause"
    }
};

export default function StatusIndicator({
    status = "UNKNOWN",
    isMonitoring = true,
    showLabel = true
}) {
    const effectiveStatus = isMonitoring
        ? status
        : "PAUSED";

    const config =
        statusConfig[effectiveStatus] ||
        statusConfig.UNKNOWN;

    return (
        <span
            className="inline-flex items-center
            gap-1.5 font-mono text-[10px]
            font-medium tracking-wide"
            style={{ color: config.color }}
            aria-label={config.label}
        >
            <svg
                width="12"
                height="12"
                viewBox="0 0 12 12"
                aria-hidden="true"
            >
                {config.shape === "circle" && (
                    <circle
                        cx="6"
                        cy="6"
                        r="4"
                        fill={config.color}
                    />
                )}

                {config.shape === "square" && (
                    <rect
                        x="2"
                        y="2"
                        width="8"
                        height="8"
                        fill={config.color}
                    />
                )}

                {config.shape === "triangle" && (
                    <path
                        d="M6 1 L11 10 H1 Z"
                        fill={config.color}
                    />
                )}

                {config.shape === "ring" && (
                    <circle
                        cx="6"
                        cy="6"
                        r="4"
                        fill="none"
                        stroke={config.color}
                        strokeWidth="1.5"
                    />
                )}

                {config.shape === "pause" && (
                    <path
                        d="M3 2 V10 M9 2 V10"
                        stroke={config.color}
                        strokeWidth="2"
                    />
                )}
            </svg>

            {showLabel && config.label}
        </span>
    );
}