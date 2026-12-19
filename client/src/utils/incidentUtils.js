export function formatIncidentDuration(
    startedAt,
    endedAt,
    now = Date.now()
) {
    if (!startedAt) return "—";

    const start = new Date(startedAt).getTime();

    const end = endedAt
        ? new Date(endedAt).getTime()
        : now;

    if (
        !Number.isFinite(start) ||
        !Number.isFinite(end)
    ) {
        return "—";
    }

    const seconds = Math.max(
        0,
        Math.floor((end - start) / 1000)
    );

    const days = Math.floor(seconds / 86400);

    const hours = Math.floor(
        (seconds % 86400) / 3600
    );

    const minutes = Math.floor(
        (seconds % 3600) / 60
    );

    const remainingSeconds = seconds % 60;

    if (days > 0) {
        return `${days}d ${hours}h ${minutes}m`;
    }

    if (hours > 0) {
        return `${hours}h ${minutes}m`;
    }

    if (minutes > 0) {
        return `${minutes}m ${remainingSeconds}s`;
    }

    return `${remainingSeconds}s`;
}

export function formatIncidentDate(value) {
    if (!value) return "—";

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
        return "—";
    }

    return date.toLocaleString();
}

export function getIncidentServiceName(incident) {
    return incident?.serviceId?.name ||
        "Unavailable service";
}