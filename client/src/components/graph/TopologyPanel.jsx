import { useMemo, useState } from "react";

import {
    RefreshCw,
    Network,
    Workflow,
    RotateCcw
} from "lucide-react";

import LoadingIndicator from "../ui/LoadingIndicator";

import TopologyGraph from "./TopologyGraph";

import useFailureImpact from
    "../../hooks/useFailureImpact";

export default function TopologyPanel({
    topology,
    loading,
    refreshing,
    onRefresh,
    selectedServiceId,
    onSelectService
}) {
    const [showImpact, setShowImpact] =
        useState(false);

    const [layoutVersion, setLayoutVersion] =
        useState(0);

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

    const {
        result: impact,
        loading: impactLoading,
        error: impactError
    } = useFailureImpact(
        selectedServiceId,
        showImpact,
        topologySignature
    );

    return (
        <section className="topology-panel">

            {/* Toolbar */}

            <div className="panel-toolbar">

                <div>
                    <p className="technical-label">
                        Workspace / Topology
                    </p>

                    <h1 className="text-sm
                        font-semibold mt-1">
                        Infrastructure map
                    </h1>
                </div>

                <div className="flex flex-wrap
                    items-center gap-2">

                    <button
                        type="button"
                        disabled={!selectedServiceId}
                        aria-pressed={showImpact}
                        onClick={() =>
                            setShowImpact(value => !value)
                        }
                        className={
                            `topology-tool-button ${
                                showImpact
                                    ? "topology-tool-active"
                                    : ""
                            }`
                        }
                    >
                        <Workflow size={14} />

                        <span>Impact overlay</span>

                    </button>

                    <button
                        type="button"
                        title="Reset graph layout"
                        aria-label="Reset graph layout"
                        disabled={
                            topology.nodes.length === 0
                        }
                        onClick={() =>
                            setLayoutVersion(
                                value => value + 1
                            )
                        }
                        className="topology-tool-button"
                    >
                        <RotateCcw size={14} />

                        <span>Reset layout</span>

                    </button>

                    <button
                        type="button"
                        onClick={onRefresh}
                        disabled={refreshing}
                        className="topology-tool-button"
                    >
                        <RefreshCw
                            size={14}
                            className={
                                refreshing
                                    ? "animate-spin"
                                    : ""
                            }
                        />

                        <span>Synchronize</span>

                    </button>

                </div>

            </div>

            {/* Impact summary */}

            {showImpact && (
                <div className="impact-summary-bar">

                    {impactLoading ? (
                        <span>
                            Calculating failure impact...
                        </span>
                    ) : impactError ? (
                        <span className="text-danger">
                            {impactError}
                        </span>
                    ) : impact ? (
                        <>

                            <span className="font-medium">
                                Simulated failure:
                                {" "}
                                {impact.failedService.name}
                            </span>

                            <span>
                                {impact.directImpact} direct
                            </span>

                            <span>
                                {impact.indirectImpact} indirect
                            </span>

                            <span className="text-warning">
                                {impact.blastRadius}% blast radius
                            </span>

                        </>
                    ) : (
                        <span>
                            Select a service to analyze.
                        </span>
                    )}

                </div>
            )}

            {/* Graph canvas */}

            <div className="topology-canvas
                topology-viewport">

                {loading ? (
                    <LoadingIndicator
                        message="Loading topology"
                    />
                ) : topology.nodes.length === 0 ? (
                    <div className="flex flex-col
                        items-center gap-3 p-6
                        text-center">

                        <Network
                            size={40}
                            strokeWidth={1}
                            className="text-muted"
                        />

                        <p className="font-medium text-sm">
                            No services registered
                        </p>

                        <p className="text-xs text-muted">
                            Register services to build
                            your infrastructure map.
                        </p>

                    </div>
                ) : (
                    <TopologyGraph
                        topology={topology}

                        selectedServiceId={
                            selectedServiceId
                        }

                        onSelectService={
                            onSelectService
                        }

                        impact={
                            showImpact ? impact : null
                        }

                        layoutVersion={layoutVersion}
                    />
                )}

            </div>

            {/* Graph legend */}

            <div className="topology-footer">

                <div className="flex flex-wrap
                    items-center gap-4">

                    <span className="technical-label">
                        Directed dependency graph
                    </span>

                    {showImpact && (
                        <>

                            <span className="text-[10px]
                                text-danger font-mono">
                                ■ ORIGIN
                            </span>

                            <span className="text-[10px]
                                text-warning font-mono">
                                ■ POTENTIAL IMPACT
                            </span>

                        </>
                    )}

                </div>

                <span className="technical-label">
                    {topology.nodes.length} nodes /
                    {" "}
                    {topology.edges.length} edges
                </span>

            </div>

        </section>
    );
}