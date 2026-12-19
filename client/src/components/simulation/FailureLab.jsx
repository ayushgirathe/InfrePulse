import {
    useMemo,
    useRef,
    useState
} from "react";

import {
    Activity,
    Play,
    RotateCcw,
    AlertCircle,
    Info
} from "lucide-react";

import {
    simulateFailure
} from "../../services/workspace.service";

import {
    getErrorMessage
} from "../../services/api";

import LoadingIndicator from "../ui/LoadingIndicator";

import SimulationMetrics from "./SimulationMetrics";

import PropagationTrace from "./PropagationTrace";

import ImpactTable from "./ImpactTable";

import "../../styles/simulation.css";

export default function FailureLab({
    workspace,
    onInspect
}) {
    const [selectedId, setSelectedId] = useState(
        workspace.selectedServiceId ||
        workspace.services[0]?._id ||
        ""
    );

    const [result, setResult] = useState(null);

    const [loading, setLoading] = useState(false);

    const [error, setError] = useState("");

    const [completedAt, setCompletedAt] =
        useState(null);

    const [resultSignature, setResultSignature] =
        useState("");

    const requestInProgress = useRef(false);

    const { services, topology } = workspace;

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

    const selectedService = services.find(
        service => service._id === selectedId
    );

    const validSelectedId = selectedService
        ? selectedId
        : "";

    const isStale = Boolean(
        result &&
        resultSignature !== topologySignature
    );

    function resetSimulation() {
        setResult(null);
        setError("");
        setCompletedAt(null);
        setResultSignature("");
    }

    function handleSelection(event) {
        setSelectedId(event.target.value);
        resetSimulation();
    }

    async function runSimulation(event) {
        event.preventDefault();

        if (requestInProgress.current) return;

        if (!validSelectedId) {
            setError("Select a failure origin.");
            return;
        }

        requestInProgress.current = true;

        setLoading(true);
        setError("");
        setResult(null);
        setCompletedAt(null);

        const currentSignature = topologySignature;

        try {
            const data = await simulateFailure(
                validSelectedId
            );

            setResult(data);

            setResultSignature(currentSignature);

            setCompletedAt(new Date());

        } catch (error) {
            setError(getErrorMessage(error));

        } finally {
            requestInProgress.current = false;
            setLoading(false);
        }
    }

    return (
        <section className="simulation-page">

            <header className="simulation-page-header">

                <div>

                    <p className="technical-label">
                        Workspace / Failure analysis
                    </p>

                    <h1 className="text-xl font-semibold mt-1">
                        Failure laboratory
                    </h1>

                    <p className="text-xs text-muted mt-2">
                        Analyze potential cascading failures
                        across your dependency network.
                    </p>

                </div>

                <div className="simulation-mode">

                    <Activity size={15} />

                    <span>READ-ONLY SIMULATION</span>

                </div>

            </header>

            <div className="simulation-page-content">

                <section className="simulation-control">

                    <form onSubmit={runSimulation}>

                        <label
                            className="technical-label"
                            htmlFor="failure-origin"
                        >
                            Failure origin
                        </label>

                        <div className="simulation-control-row">

                            <select
                                id="failure-origin"
                                className="field-control"
                                value={validSelectedId}
                                onChange={handleSelection}
                                disabled={loading}
                                required
                            >

                                <option value="">
                                    Select a service
                                </option>

                                {services.map(service => (
                                    <option
                                        key={service._id}
                                        value={service._id}
                                    >
                                        {service.name}
                                    </option>
                                ))}

                            </select>

                            <button
                                type="submit"
                                className="primary-button"
                                disabled={
                                    loading ||
                                    !validSelectedId
                                }
                            >

                                <Play size={15} />

                                {loading
                                    ? "Analyzing..."
                                    : "Run simulation"}

                            </button>

                            <button
                                type="button"
                                className="secondary-button"
                                disabled={loading}
                                onClick={resetSimulation}
                            >

                                <RotateCcw size={15} />

                                Reset

                            </button>

                        </div>

                    </form>

                    <div className="simulation-disclaimer">

                        <Info
                            size={14}
                            className="shrink-0"
                        />

                        <span>
                            Simulations do not modify service
                            status, monitoring history or
                            incident records.
                        </span>

                    </div>

                </section>

                {error && (
                    <div
                        className="management-error"
                        role="alert"
                    >

                        <AlertCircle size={16} />

                        {error}

                    </div>
                )}

                {loading ? (
                    <div className="simulation-empty">

                        <LoadingIndicator
                            message="Analyzing dependency network"
                        />

                    </div>
                ) : result ? (
                    <>

                        {isStale && (
                            <div
                                className="simulation-stale"
                                role="status"
                            >

                                <AlertCircle
                                    size={16}
                                    className="shrink-0"
                                />

                                The dependency graph has changed.
                                Run the simulation again to
                                obtain updated results.

                            </div>
                        )}

                        <div className="simulation-result-heading">

                            <div>

                                <p className="technical-label">
                                    Analysis result
                                </p>

                                <h2 className="font-semibold mt-1">

                                    {result.failedService.name}

                                </h2>

                            </div>

                            {completedAt && (
                                <span className="technical-label">

                                    Completed at{" "}

                                    {completedAt.toLocaleTimeString()}

                                </span>
                            )}

                        </div>

                        <SimulationMetrics
                            result={result}
                        />

                        <PropagationTrace
                            result={result}
                        />

                        <ImpactTable
                            impactedServices={
                                result.impactedServices
                            }

                            services={services}

                            onInspect={onInspect}
                        />

                        <div className="simulation-method">

                            <p className="technical-label">
                                Analysis methodology
                            </p>

                            <p className="text-xs text-muted mt-2">

                                Reverse adjacency list traversal
                                using breadth-first search.
                                A visited set prevents duplicate
                                processing and cyclic traversal.

                            </p>

                            <div className="simulation-method-values">

                                <span>
                                    TIME: O(V + E)
                                </span>

                                <span>
                                    SPACE: O(V + E)
                                </span>

                                <span>

                                    NETWORK: {result.totalServices}
                                    {" "}SERVICES

                                </span>

                            </div>

                        </div>

                    </>
                ) : (
                    <div className="simulation-empty blueprint-grid">

                        <Activity
                            size={46}
                            strokeWidth={1}
                            className="text-primary"
                        />

                        <h2 className="font-medium">
                            Awaiting failure scenario
                        </h2>

                        <p className="text-xs text-muted max-w-sm text-center">

                            {services.length === 0
                                ? "Register services and configure dependencies before running an analysis."
                                : "Select a service as the hypothetical failure origin and run a simulation to analyze its potential impact."}

                        </p>

                    </div>
                )}

            </div>

        </section>
    );
}