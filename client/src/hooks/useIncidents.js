import {
    useCallback,
    useEffect,
    useRef,
    useState
} from "react";

import {
    fetchIncidents
} from "../services/workspace.service";

import {
    getErrorMessage
} from "../services/api";

export default function useIncidents() {
    const [incidents, setIncidents] = useState([]);

    const [loading, setLoading] = useState(true);

    const [refreshing, setRefreshing] =
        useState(false);

    const [error, setError] = useState("");

    const [lastSyncedAt, setLastSyncedAt] =
        useState(null);

    const mounted = useRef(false);

    const requestInProgress = useRef(false);

    const refresh = useCallback(async () => {
        if (requestInProgress.current) return;

        requestInProgress.current = true;

        if (mounted.current) {
            setRefreshing(true);
        }

        try {
            const data = await fetchIncidents();

            if (!mounted.current) return;

            setIncidents(data);
            setLastSyncedAt(new Date());
            setError("");

        } catch (error) {
            if (mounted.current) {
                setError(getErrorMessage(error));
            }

        } finally {
            requestInProgress.current = false;

            if (mounted.current) {
                setLoading(false);
                setRefreshing(false);
            }
        }
    }, []);

    useEffect(() => {
        mounted.current = true;

        void refresh();

        const timer = setInterval(
            refresh,
            15000
        );

        return () => {
            mounted.current = false;
            clearInterval(timer);
        };

    }, [refresh]);

    return {
        incidents,
        loading,
        refreshing,
        error,
        lastSyncedAt,
        refresh
    };
}