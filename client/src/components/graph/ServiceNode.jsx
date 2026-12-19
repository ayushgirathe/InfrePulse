import { memo } from "react";

import {
    Handle,
    Position
} from "@xyflow/react";

import { Server } from "lucide-react";

import StatusIndicator from "../ui/StatusIndicator";

function ServiceNode({ data, selected }) {
    const effectiveStatus = data.isMonitoring
        ? data.status
        : "PAUSED";

    const impactLabels = {
        ORIGIN: "Failure origin",
        DIRECT: "Direct impact",
        INDIRECT: "Indirect impact"
    };

    return (
        <div
            className={[
                "service-node",
                `node-status-${effectiveStatus.toLowerCase()}`,
                selected ? "node-selected" : "",
                data.impactType
                    ? `node-impact-${data.impactType.toLowerCase()}`
                    : ""
            ].filter(Boolean).join(" ")}
        >

            <Handle
                type="target"
                position={Position.Left}
                isConnectable={false}
                className="service-node-handle"
            />

            <div className="service-node-header">

                <Server
                    size={15}
                    strokeWidth={1.6}
                    className="shrink-0 text-muted"
                />

                <span
                    className="service-node-name"
                    title={data.name}
                >
                    {data.name}
                </span>

            </div>

            <div className="service-node-status">

                <StatusIndicator
                    status={data.status}
                    isMonitoring={data.isMonitoring}
                />

            </div>

            <div className="service-node-footer">

                {data.impactType ? (
                    <span className={
                        data.impactType === "ORIGIN"
                            ? "text-danger"
                            : "text-warning"
                    }>
                        {impactLabels[data.impactType]}
                    </span>
                ) : (
                    <span className="text-muted">
                        Service endpoint
                    </span>
                )}

                <span className="text-muted">
                    {data.impactType
                        ? `D${data.depth}`
                        : "HTTP"}
                </span>

            </div>

            <Handle
                type="source"
                position={Position.Right}
                isConnectable={false}
                className="service-node-handle"
            />

        </div>
    );
}

export default memo(ServiceNode);