import { useEffect, useState } from "react";

import {
    fetchServiceHistory,
    fetchServiceStats
} from "../services/workspace.service";

import {
    getErrorMessage
} from "../services/api";

export default function useServiceAnalytics(serviceId) {
    const [snapshot, setSnapshot] = useState(null);

    const [loading, setLoading] = useState(true);

    const [error, setError] = useState("");

    useEffect(() => {
        let active = true;
        let requestInProgress = false;

        setSnapshot(null);
        setError("");

        if (!serviceId) {
            setLoading(false);
            return;
        }

        setLoading(true);

        async function loadAnalytics() {
            if (requestInProgress) return;

            requestInProgress = true;

            try {
                const results = await Promise.allSettled([
                    fetchServiceHistory(serviceId),
                    fetchServiceStats(serviceId)
                ]);

                const failedRequest = results.find(
                    result => result.status === "rejected"
                );

                if (failedRequest) {
                    throw failedRequest.reason;
                }

                if (!active) return;

                setSnapshot({
                    serviceId,
                    history: results[0].value,
                    stats: results[1].value,
                    updatedAt: new Date()
                });

                setError("");

            } catch (error) {
                if (active) {
                    setError(getErrorMessage(error));
                }

            } finally {
                requestInProgress = false;

                if (active) {
                    setLoading(false);
                }
            }
        }

        loadAnalytics();

        const interval = setInterval(
            loadAnalytics,
            15000
        );

        return () => {
            active = false;
            clearInterval(interval);
        };

    }, [serviceId]);

    const currentSnapshot =
        snapshot?.serviceId === serviceId
            ? snapshot
            : null;

    return {
        history: currentSnapshot?.history || [],

        stats: currentSnapshot?.stats || null,

        updatedAt: currentSnapshot?.updatedAt || null,

        loading,

        error
    };
}