import {
    useState,
    useEffect,
    useCallback,
    useRef
} from "react";

import {
    fetchServices,
    fetchTopology,
    fetchIncidents
} from "../services/workspace.service";

import { getErrorMessage } from "../services/api";

export default function useWorkspace() {
    const [services, setServices] = useState([]);

    const [topology, setTopology] = useState({
        nodes: [],
        edges: []
    });

    const [incidents, setIncidents] = useState([]);

    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);

    const [error, setError] = useState("");
    const [lastSyncedAt, setLastSyncedAt] = useState(null);

    const [selectedServiceId, setSelectedServiceId] =
        useState(null);

    const mounted = useRef(false);
    const requestInProgress = useRef(false);

    const refreshQueued = useRef(false);
    const refresh = useCallback(async () => {
        if (requestInProgress.current) {
            refreshQueued.current = true;
            return;
        }

        requestInProgress.current = true;

        setRefreshing(true);

        try {
            const results = await Promise.allSettled([
                fetchServices(),
                fetchTopology(),
                fetchIncidents("OPEN")
            ]);

            const failedRequest = results.find(
                result => result.status === "rejected"
            );

            if (failedRequest) {
                throw failedRequest.reason;
            }

            const [
                serviceData,
                topologyData,
                incidentData
            ] = results.map(result => result.value);

            if (!mounted.current) return;

            setServices(serviceData);
            setTopology(topologyData);
            setIncidents(incidentData);

            setSelectedServiceId(previous => {
                const stillExists = serviceData.some(
                    service => service._id === previous
                );

                if (stillExists) return previous;

                const failedService = serviceData.find(
                    service =>
                        service.status === "DOWN" &&
                        service.isMonitoring
                );

                return (
                    failedService?._id ||
                    serviceData[0]?._id ||
                    null
                );
            });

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

                if (refreshQueued.current) {
                    refreshQueued.current = false;

                    void refresh();
                }
            }
        }
    }, []);

    useEffect(() => {
        mounted.current = true;

        refresh();

        const interval = setInterval(refresh, 15000);

        return () => {
            mounted.current = false;
            clearInterval(interval);
        };
    }, [refresh]);

    const selectedService = services.find(
        service => service._id === selectedServiceId
    ) || null;

    const summary = {
        total: services.length,

        up: services.filter(
            s => s.isMonitoring && s.status === "UP"
        ).length,

        down: services.filter(
            s => s.isMonitoring && s.status === "DOWN"
        ).length,

        degraded: services.filter(
            s => s.isMonitoring && s.status === "DEGRADED"
        ).length,

        unknown: services.filter(
            s => s.isMonitoring && s.status === "UNKNOWN"
        ).length,

        paused: services.filter(
            s => !s.isMonitoring
        ).length
    };

    return {
        services,
        topology,
        incidents,
        summary,
        selectedService,
        selectedServiceId,
        setSelectedServiceId,
        loading,
        refreshing,
        error,
        lastSyncedAt,
        refresh
    };
}