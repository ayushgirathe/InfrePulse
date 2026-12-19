import { useMemo } from "react";

import {
    ResponsiveContainer,
    AreaChart,
    Area,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ReferenceLine
} from "recharts";

function ChartTooltip({ active, payload }) {
    if (!active || !payload?.length) {
        return null;
    }

    const check = payload[0].payload;

    return (
        <div className="analytics-tooltip">

            <p className="technical-label">
                Health check
            </p>

            <p className="font-mono text-xs mt-2">
                {new Date(
                    check.checkedAt
                ).toLocaleString()}
            </p>

            <p className="text-sm font-medium mt-2">
                {check.responseTime !== null
                    ? `${check.responseTime} ms`
                    : "No response"}
            </p>

            <p className="font-mono text-[10px] mt-1">
                Status: {check.status}
            </p>

        </div>
    );
}

export default function ResponseTimeChart({
    history,
    threshold
}) {
    const chartData = useMemo(() => {
        return [...history]
            .sort(
                (a, b) =>
                    new Date(a.checkedAt) -
                    new Date(b.checkedAt)
            )
            .map(check => ({
                checkedAt: check.checkedAt,

                timestamp: new Date(
                    check.checkedAt
                ).getTime(),

                responseTime:
                    check.responseTime ?? null,

                status: check.status
            }));
    }, [history]);

    return (
        <div className="analytics-chart-section">

            <div className="flex items-center
                justify-between gap-2 mb-3">

                <p className="technical-label">
                    Response time history
                </p>

                <span className="font-mono
                    text-[10px] text-muted">

                    {chartData.length} checks

                </span>

            </div>

            {chartData.length === 0 ? (
                <div className="analytics-empty">

                    Waiting for monitoring data.

                </div>
            ) : (
                <div className="response-chart">

                    <ResponsiveContainer
                        width="100%"
                        height="100%"
                    >

                        <AreaChart
                            data={chartData}

                            margin={{
                                top: 12,
                                right: 12,
                                left: -15,
                                bottom: 0
                            }}
                        >

                            <CartesianGrid
                                stroke="#d3d5cb"
                                strokeDasharray="3 3"
                                vertical={false}
                            />

                            <XAxis
                                dataKey="timestamp"

                                type="number"

                                scale="time"

                                domain={[
                                    "dataMin",
                                    "dataMax"
                                ]}

                                tickFormatter={value =>
                                    new Date(value)
                                        .toLocaleTimeString(
                                            [],
                                            {
                                                hour: "2-digit",
                                                minute: "2-digit"
                                            }
                                        )
                                }

                                tick={{
                                    fontSize: 9,
                                    fill: "#69705f",
                                    fontFamily:
                                        "IBM Plex Mono"
                                }}

                                axisLine={false}
                                tickLine={false}

                                minTickGap={25}
                            />

                            <YAxis
                                domain={[0, "auto"]}

                                tick={{
                                    fontSize: 9,
                                    fill: "#69705f",
                                    fontFamily:
                                        "IBM Plex Mono"
                                }}

                                axisLine={false}
                                tickLine={false}

                                tickFormatter={value =>
                                    `${value}`
                                }
                            />

                            <Tooltip
                                content={<ChartTooltip />}
                            />

                            <ReferenceLine
                                y={threshold}
                                stroke="#ac762d"
                                strokeDasharray="5 4"
                                ifOverflow="discard"
                            />

                            <Area
                                type="linear"

                                dataKey="responseTime"

                                stroke="#626d42"
                                strokeWidth={1.8}

                                fill="#626d42"
                                fillOpacity={0.08}

                                dot={
                                    chartData.length === 1
                                        ? { r: 3 }
                                        : false
                                }

                                activeDot={{ r: 4 }}

                                connectNulls={false}

                                isAnimationActive={false}
                            />

                        </AreaChart>

                    </ResponsiveContainer>

                </div>
            )}

            <div className="flex items-center
                justify-between gap-2 mt-2">

                <span className="font-mono
                    text-[10px] text-muted">

                    Response time (ms)

                </span>

                <span className="font-mono
                    text-[10px] text-warning">

                    Threshold: {threshold}ms

                </span>

            </div>

        </div>
    );
}