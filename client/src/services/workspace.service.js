import api from "./api";

export async function fetchServices() {
    const { data } = await api.get("/services");
    return data.data;
}

export async function fetchTopology() {
    const { data } = await api.get("/graph");
    return data.data;
}

export async function fetchIncidents(status) {
    const { data } = await api.get("/incidents", {
        params: status ? { status } : {}
    });

    return data.data;
}

export async function fetchServiceHistory(id) {
    const { data } = await api.get(
        `/services/${id}/history`
    );

    return data.data;
}

export async function fetchServiceStats(id) {
    const { data } = await api.get(
        `/services/${id}/stats`
    );

    return data.data;
}

export async function simulateFailure(id) {
    const { data } = await api.get(
        `/graph/simulate/${id}`
    );

    return data.data;
}