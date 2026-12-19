export default function BrandMark({
    dark = false,
    compact = false,
    size = 36
}) {
    const accent = dark ? "#b6c38f" : "#626d42";
    const ink = dark ? "#f4f3ed" : "#292c27";
    const background = dark ? "#292e28" : "#f4f3ed";

    return (
        <div className="inline-flex items-center gap-2.5">

            <svg
                width={size}
                height={size}
                viewBox="0 0 64 64"
                fill="none"
                aria-hidden="true"
            >
                <g
                    stroke={accent}
                    strokeWidth="2.4"
                    strokeLinejoin="round"
                >
                    <path d="M14 19 H34 V39 H50" />

                    <path d="M14 45 H24 V29 H34" />

                    <rect
                        x="6"
                        y="11"
                        width="16"
                        height="16"
                        fill={background}
                    />

                    <rect
                        x="6"
                        y="37"
                        width="16"
                        height="16"
                        fill={background}
                    />

                    <rect
                        x="42"
                        y="31"
                        width="16"
                        height="16"
                        fill={accent}
                    />
                </g>
            </svg>

            {!compact && (
                <span
                    className="text-[25px] font-bold
                    tracking-[-1.3px] leading-none"
                    style={{ color: ink }}
                >
                    infrapulse
                    <span style={{ color: accent }}>
                        .
                    </span>
                </span>
            )}
        </div>
    );
}