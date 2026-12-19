export default function TopologySchematic() {
    const nodes = [
        { x: 180, y: 82, label: "N01" },
        { x: 278, y: 180, label: "N02" },
        { x: 111, y: 249, label: "N03", failed: true },
        { x: 111, y: 111, label: "N04" },
        { x: 180, y: 278, label: "N05" }
    ];

    return (
        <div className="relative w-full max-w-[420px]">

            <svg
                viewBox="0 0 360 360"
                className="w-full"
                role="img"
                aria-label="Illustrative service dependency schematic"
            >
                <g
                    stroke="#a1aa91"
                    fill="none"
                    strokeWidth="1"
                >
                    <circle
                        cx="180"
                        cy="180"
                        r="145"
                        strokeDasharray="3 7"
                    />

                    <circle
                        cx="180"
                        cy="180"
                        r="98"
                    />

                    <circle
                        cx="180"
                        cy="180"
                        r="55"
                        strokeDasharray="3 5"
                    />

                    <path
                        d="M35 180 H325 M180 35 V325"
                        strokeDasharray="2 6"
                    />

                    <path
                        d="M180 82 V180 H278
                           M180 180 L111 249
                           M180 180 L111 111
                           M180 180 V278"
                        strokeWidth="1.5"
                    />
                </g>

                {nodes.map(node => (
                    <g key={node.label}>

                        <rect
                            x={node.x - 9}
                            y={node.y - 9}
                            width="18"
                            height="18"
                            fill="#eae9e2"
                            stroke={
                                node.failed
                                    ? "#b64032"
                                    : "#626d42"
                            }
                            strokeWidth="1.8"
                        />

                        <text
                            x={node.x + 14}
                            y={node.y - 12}
                            fontSize="9"
                            fontFamily="IBM Plex Mono"
                            fill={
                                node.failed
                                    ? "#b64032"
                                    : "#69705f"
                            }
                        >
                            {node.label}
                        </text>

                    </g>
                ))}

                <rect
                    x="164"
                    y="164"
                    width="32"
                    height="32"
                    fill="#626d42"
                />

                <text
                    x="180"
                    y="184"
                    textAnchor="middle"
                    fontFamily="IBM Plex Mono"
                    fontSize="12"
                    fill="#ffffff"
                >
                    IP
                </text>

                <g
                    fill="#69705f"
                    fontSize="8"
                    fontFamily="IBM Plex Mono"
                >
                    <text x="187" y="31">000°</text>
                    <text x="329" y="183">090°</text>
                    <text x="187" y="340">180°</text>
                    <text x="5" y="183">270°</text>
                </g>
            </svg>

        </div>
    );
}