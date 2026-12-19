export const buildReverseGraph = (dependencies) => {
    const graph = new Map();

    for (const dependency of dependencies) {
        const source = dependency.sourceService.toString();
        const target = dependency.targetService.toString();

        if (!graph.has(target)) {
            graph.set(target, []);
        }

        graph.get(target).push(source);
    }

    return graph;
};

export const calculateImpact = (
    failedServiceId,
    dependencies
) => {
    const graph = buildReverseGraph(dependencies);

    const failedId = failedServiceId.toString();

    const visited = new Set([failedId]);

    const queue = [
        {
            serviceId: failedId,
            depth: 0
        }
    ];

    const impactedServices = [];

    let front = 0;

    while (front < queue.length) {
        const current = queue[front++];

        const dependents =
            graph.get(current.serviceId) || [];

        for (const dependent of dependents) {
            if (visited.has(dependent)) {
                continue;
            }

            visited.add(dependent);

            const impact = {
                serviceId: dependent,
                depth: current.depth + 1,
                impactType:
                    current.depth === 0
                        ? "DIRECT"
                        : "INDIRECT"
            };

            impactedServices.push(impact);

            queue.push({
                serviceId: dependent,
                depth: current.depth + 1
            });
        }
    }

    return impactedServices;
};