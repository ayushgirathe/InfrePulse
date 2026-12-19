import {
    Network,
    Server,
    Activity,
    TriangleAlert
} from "lucide-react";

const tools = [
    {
        id: "topology",
        label: "Infrastructure topology",
        icon: Network,
        available: true
    },
    {
        id: "services",
        label: "Service registry",
        icon: Server,
        available: true
    },
    {
        id: "simulation",
        label: "Failure laboratory",
        icon: Activity,
        available: true
    },
    {
        id: "incidents",
        label: "Incident journal",
        icon: TriangleAlert,
        available: true
    }
];

export default function ToolRail({
    activeTool,
    onToolChange
}) {
    return (
        <aside className="tool-rail">

            {tools.map(tool => {
                const Icon = tool.icon;

                const active =
                    activeTool === tool.id;

                return (
                    <button
                        key={tool.id}
                        type="button"

                        className={
                            active
                                ? "rail-button rail-active"
                                : "rail-button"
                        }

                        disabled={!tool.available}

                        title={
                            tool.available
                                ? tool.label
                                : `${tool.label} — Coming soon`
                        }

                        aria-label={tool.label}

                        aria-current={
                            active ? "page" : undefined
                        }

                        onClick={() =>
                            onToolChange(tool.id)
                        }
                    >

                        <Icon
                            size={21}
                            strokeWidth={1.6}
                        />

                    </button>
                );
            })}

            <div className="mt-auto pb-4">

                <span className="font-mono
                    text-[9px] text-[#929b80]">

                    V1

                </span>

            </div>

        </aside>
    );
}