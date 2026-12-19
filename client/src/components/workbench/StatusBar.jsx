export default function StatusBar({
    summary,
    incidents,
    refreshing,
    error,
    lastSyncedAt
}) {
    const connectionLabel = error
        ? "SYNC FAILED"
        : refreshing
            ? "SYNCHRONIZING"
            : lastSyncedAt
                ? "API CONNECTED"
                : "CONNECTING";

    const connectionColor = error
        ? "text-danger"
        : refreshing || !lastSyncedAt
            ? "text-warning"
            : "text-success";

    return (
        <footer className="workspace-statusbar">

            <div className="flex items-center
                flex-wrap gap-x-5 gap-y-1">

                <span className={
                    `flex items-center gap-2
                    ${connectionColor}`
                }>

                    <span className="w-1.5 h-1.5
                        rounded-full bg-current" />

                    {connectionLabel}

                </span>

                <span>
                    {String(summary.total).padStart(2, "0")}
                    {" "}SERVICES
                </span>

                <span className={
                    incidents.length > 0
                        ? "text-danger"
                        : "text-muted"
                }>
                    {String(incidents.length).padStart(2, "0")}
                    {" "}OPEN INCIDENTS
                </span>

            </div>

            <div className="flex items-center gap-5">

                <span className="hidden md:inline">
                    LAST SYNC: {
                        lastSyncedAt
                            ? lastSyncedAt.toLocaleTimeString()
                            : "--:--:--"
                    }
                </span>

                <span>INFRAPULSE / V1.0</span>

            </div>

        </footer>
    );
}