import api from "./api";

export async function createService(serviceData) {
    const response = await api.post(
        "/services",
        serviceData
    );

    return response.data.data;
}

export async function updateService(id, serviceData) {
    const response = await api.patch(
        `/services/${id}`,
        serviceData
    );

    return response.data.data;
}

export async function deleteService(id) {
    const response = await api.delete(
        `/services/${id}`
    );

    return response.data;
}

export async function toggleMonitoring(id, isMonitoring) {
    return updateService(id, {
        isMonitoring
    });
}

export async function fetchDependencies() {
    const response = await api.get("/dependencies");

    return response.data.data;
}

export async function createDependency(dependencyData) {
    const response = await api.post(
        "/dependencies",
        dependencyData
    );

    return response.data.data;
}

export async function deleteDependency(id) {
    const response = await api.delete(
        `/dependencies/${id}`
    );

    return response.data;
}