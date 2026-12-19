const severityConfig = {
    LOW: {
        color: "#69705f",
        bars: 1
    },

    MEDIUM: {
        color: "#ac762d",
        bars: 2
    },

    HIGH: {
        color: "#b64032",
        bars: 3
    },

    CRITICAL: {
        color: "#8f2925",
        bars: 4
    }
};

export default function SeverityIndicator({
    severity
}) {
    const config = severityConfig[severity] || {
        color: "#69705f",
        bars: 0
    };

    return (
        <span
            className="severity-indicator"
            style={{ color: config.color }}
        >

            <span
                className="severity-bars"
                aria-hidden="true"
            >

                {[1, 2, 3, 4].map(bar => (
                    <span
                        key={bar}
                        style={{
                            height: `${4 + bar * 3}px`,

                            backgroundColor:
                                bar <= config.bars
                                    ? config.color
                                    : "#d3d5cb"
                        }}
                    />
                ))}

            </span>

            {severity || "UNKNOWN"}

        </span>
    );
}