import { useState } from "react";

import { AlertCircle } from "lucide-react";

import WorkspaceHeader from
    "../components/workbench/WorkspaceHeader";

import ToolRail from
    "../components/workbench/ToolRail";

import ServiceExplorer from
    "../components/workbench/ServiceExplorer";

import StatusBar from
    "../components/workbench/StatusBar";

import TopologyPanel from
    "../components/graph/TopologyPanel";

import DiagnosticPanel from
    "../components/diagnostics/DiagnosticPanel";

import ServiceRegistry from
    "../components/services/ServiceRegistry";

import "../styles/workbench.css";
import FailureLab from
    "../components/simulation/FailureLab";

import IncidentJournal from
    "../components/incidents/IncidentJournal";

export default function WorkbenchLayout({
    workspace
}) {
    const [activeTool, setActiveTool] =
        useState("topology");

    function inspectService(serviceId) {
        workspace.setSelectedServiceId(serviceId);

        setActiveTool("topology");
    }

    return (
        <div className="workbench-shell">

            <WorkspaceHeader />

            <div className="workbench-body">

                <ToolRail
                    activeTool={activeTool}

                    onToolChange={setActiveTool}
                />

                <ServiceExplorer
                    services={workspace.services}

                    summary={workspace.summary}

                    selectedServiceId={
                        workspace.selectedServiceId
                    }

                    onSelectService={inspectService}

                    onManageServices={() =>
                        setActiveTool("services")
                    }
                />

                <main className="workbench-main">

                    {workspace.error && (
                        <div
                            className="workspace-error"
                            role="alert"
                        >

                            <AlertCircle
                                size={16}
                                className="shrink-0"
                            />

                            <span>
                                {workspace.error}
                            </span>

                            <button
                                type="button"
                                className="underline ml-auto"
                                onClick={workspace.refresh}
                            >
                                Retry
                            </button>

                        </div>
                    )}

                    {activeTool === "topology" && (
                        <>

                            <TopologyPanel
                                topology={workspace.topology}

                                loading={workspace.loading}

                                refreshing={workspace.refreshing}

                                onRefresh={workspace.refresh}

                                selectedServiceId={
                                    workspace.selectedServiceId
                                }

                                onSelectService={
                                    workspace.setSelectedServiceId
                                }
                            />

                            <DiagnosticPanel
                                service={workspace.selectedService}

                                incidents={workspace.incidents}
                            />

                        </>
                    )}

                    {activeTool === "services" && (
                        <ServiceRegistry
                            workspace={workspace}

                            onInspect={inspectService}
                        />
                    )}
                    {activeTool === "simulation" && (
                        <FailureLab
                            workspace={workspace}
                            onInspect={inspectService}
                        />
                    )}
                    {activeTool === "incidents" && (
                        <IncidentJournal
                            workspace={workspace}
                            onInspect={inspectService}
                        />
                    )}

                </main>

            </div>

            <StatusBar
                summary={workspace.summary}

                incidents={workspace.incidents}

                refreshing={workspace.refreshing}

                error={workspace.error}

                lastSyncedAt={workspace.lastSyncedAt}
            />

        </div>
    );
}