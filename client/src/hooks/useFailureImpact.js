import { useEffect, useState } from "react";

import {
    simulateFailure
} from "../services/workspace.service";

import {
    getErrorMessage
} from "../services/api";

export default function useFailureImpact(
    serviceId,
    enabled,
    topologySignature
) {
    const [result, setResult] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    useEffect(() => {
        let active = true;

        setResult(null);
        setError("");

        if (!enabled || !serviceId) {
            setLoading(false);
            return;
        }

        async function loadImpact() {
            setLoading(true);

            try {
                const data = await simulateFailure(
                    serviceId
                );

                if (active) {
                    setResult(data);
                }

            } catch (error) {
                if (active) {
                    setError(getErrorMessage(error));
                }

            } finally {
                if (active) {
                    setLoading(false);
                }
            }
        }

        loadImpact();

        return () => {
            active = false;
        };

    }, [
        serviceId,
        enabled,
        topologySignature
    ]);

    const currentResult =
        enabled &&
        result?.failedService?.id === serviceId
            ? result
            : null;

    return {
        result: currentResult,
        loading,
        error
    };
}