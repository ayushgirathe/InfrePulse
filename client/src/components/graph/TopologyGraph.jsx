import {
    useCallback,
    useEffect,
    useMemo,
    useRef,
} from "react";

import {
    ReactFlow,
    Controls,
    MiniMap,
    MarkerType,
    useNodesState
} from "@xyflow/react";

import "@xyflow/react/dist/style.css";

import ServiceNode from "./ServiceNode";

import layoutGraph from "../../utils/graphLayout";

import "../../styles/topology.css";

const nodeTypes = {
    service: ServiceNode
};

export default function TopologyGraph({
    topology,
    selectedServiceId,
    onSelectService,
    impact,
    layoutVersion
}) {
    const [nodes, setNodes, onNodesChange] = useNodesState([]);

    const flowInstance = useRef(null);
    const previousLayoutKey = useRef("");

    const topologySignature = useMemo(() => {
        return JSON.stringify({
            nodes: topology.nodes
                .map(node => node.id)
                .sort(),

            edges: topology.edges
                .map(edge =>
                    `${edge.source}:${edge.target}`
                )
                .sort()
        });
    }, [topology]);

    const impactMap = useMemo(() => {
        const map = new Map();

        if (!impact) return map;

        map.set(impact.failedService.id, {
            impactType: "ORIGIN",
            depth: 0
        });

        impact.impactedServices.forEach(service => {
            map.set(service.serviceId, {
                impactType: service.impactType,
                depth: service.depth
            });
        });

        return map;
    }, [impact]);

    const graphNodes = useMemo(() => {
        return topology.nodes.map(node => ({
            id: node.id,

            type: "service",

            position: { x: 0, y: 0 },

            selected: node.id === selectedServiceId,

            data: {
                name: node.name,
                status: node.status,
                isMonitoring: node.isMonitoring,

                impactType:
                    impactMap.get(node.id)?.impactType,

                depth:
                    impactMap.get(node.id)?.depth
            }
        }));
    }, [
        topology.nodes,
        selectedServiceId,
        impactMap
    ]);

    const graphEdges = useMemo(() => {
        return topology.edges.map(edge => {
            const sourceImpact =
                impactMap.get(edge.source);

            const targetImpact =
                impactMap.get(edge.target);

            const highlighted =
                sourceImpact &&
                targetImpact &&
                sourceImpact.depth ===
                    targetImpact.depth + 1;

            const color = highlighted
                ? "#ac762d"
                : "#818b70";

            return {
                id: edge.id,
                source: edge.source,
                target: edge.target,

                type: "smoothstep",

                animated: Boolean(highlighted),

                selectable: false,

                style: {
                    stroke: color,
                    strokeWidth: highlighted ? 2 : 1.5
                },

                markerEnd: {
                    type: MarkerType.ArrowClosed,
                    color,
                    width: 16,
                    height: 16
                }
            };
        });
    }, [topology.edges, impactMap]);

    useEffect(() => {
        const layoutKey =
            `${topologySignature}:${layoutVersion}`;

        const requiresLayout =
            previousLayoutKey.current !== layoutKey;

        previousLayoutKey.current = layoutKey;

        setNodes(previousNodes => {
            if (requiresLayout) {
                return layoutGraph(
                    graphNodes,
                    graphEdges
                );
            }

            const previousPositions = new Map(
                previousNodes.map(node => [
                    node.id,
                    node.position
                ])
            );

            return graphNodes.map(node => ({
                ...node,

                position:
                    previousPositions.get(node.id) ||
                    node.position
            }));
        });

    }, [
        graphNodes,
        graphEdges,
        topologySignature,
        layoutVersion,
        setNodes
    ]);

    useEffect(() => {
        const frame = requestAnimationFrame(() => {
            flowInstance.current?.fitView({
                padding: 0.2,
                duration: 300
            });
        });

        return () => cancelAnimationFrame(frame);

    }, [
        topologySignature,
        layoutVersion
    ]);


    const onNodeClick = useCallback(
        (_, node) => {
            onSelectService(node.id);
        },
        [onSelectService]
    );

    return (
        <div className="topology-flow">

            <ReactFlow
                nodes={nodes}
                edges={graphEdges}
                nodeTypes={nodeTypes}

                onNodesChange={onNodesChange}
                onNodeClick={onNodeClick}

                onInit={instance => {
                    flowInstance.current = instance;
                }}

                fitView
                fitViewOptions={{
                    padding: 0.2
                }}

                minZoom={0.2}
                maxZoom={2}

                nodesDraggable
                nodesConnectable={false}
                elementsSelectable

                deleteKeyCode={null}

                panOnDrag
                zoomOnScroll

                proOptions={{
                    hideAttribution: false
                }}
            >

                <Controls
                    position="bottom-left"
                    showInteractive={false}
                />

                <MiniMap
                    position="bottom-right"
                    pannable
                    zoomable

                    nodeColor={node => {
                        if (!node.data.isMonitoring) {
                            return "#92978a";
                        }

                        switch (node.data.status) {
                            case "UP":
                                return "#397451";

                            case "DOWN":
                                return "#b64032";

                            case "DEGRADED":
                                return "#ac762d";

                            default:
                                return "#92978a";
                        }
                    }}

                    maskColor="rgba(234, 233, 226, 0.65)"
                />

            </ReactFlow>

        </div>
    );
}