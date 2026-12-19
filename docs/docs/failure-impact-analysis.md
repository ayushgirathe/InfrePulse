# Dependency-aware failure impact analysis

InfraPulse combines scheduled HTTP monitoring with a directed service dependency graph. It distinguishes measured endpoint health from potential downstream impact.

## Dependency semantics

An edge A → B means A depends on B. If B fails, A may be affected. Dependencies are scoped to the authenticated owner, and self-dependencies and duplicate edges are rejected. Cycles are supported by the traversal algorithm.

## Reverse breadth-first search

`server/src/services/graph.service.js` builds a reverse adjacency map from dependency target to dependent sources. Starting at the failed service, breadth-first search visits dependents in increasing distance. A visited set prevents repeated visits and excludes the origin; a queue with a moving front index avoids repeated array shifting. Each result contains the service ID, shortest depth and impact type (DIRECT at depth 1, INDIRECT otherwise).

```mermaid
flowchart LR
    A[GitHub API] --> B[JSONPlaceholder API]
    A --> C[HTTPBin API]
    B --> D[Failure Test API]
    C --> D
```

These are illustrative configured dependencies, not claims about the real public APIs. If D fails, B and C are direct impacts and A is an indirect impact. With four registered services, the blast radius is 3 / (4 - 1) × 100 = 100%. The origin is excluded from the denominator; a single-service graph returns zero. Time and auxiliary space complexity are O(V + E), where V is the number of services and E the number of dependencies.

## Monitoring lifecycle

The Node.js scheduler runs every 15 seconds and selects enabled services whose configured check interval has elapsed. Checks run in batches of five, with in-process overlap guards. HTTP requests have a timeout; non-2xx responses or request failures are DOWN, successful responses above the configured latency threshold are DEGRADED, and other successful responses are UP. Health records and current service state are stored in MongoDB. The dashboard polls independently every 15 seconds.

The HTTP request helper restricts protocols and ports, validates resolved IP addresses, pins the selected destination and does not follow redirects. These are SSRF mitigations, not a complete network security boundary. Production deployment should add network-level egress controls.

## Incident lifecycle

A DOWN result creates an OPEN incident if none exists for that service. A partial unique database index prevents multiple OPEN incidents for the same service. Reverse BFS captures impacted service IDs at incident creation. Severity is LOW for zero impacts, MEDIUM for one or two, HIGH for three or four, and CRITICAL for five or more. A subsequent UP or DEGRADED check resolves the open incident. Impact membership and severity are snapshots, not continuously recomputed predictions.

## Failure Laboratory

Select a service and run a simulation. The authenticated graph endpoint calculates potential impact without changing monitoring status, creating incidents or making external HTTP checks. The interface displays direct and indirect impact, traversal depth and blast radius. The graph is an approximation of configured relationships, not proof of actual cascading outages.

## Limitations

The scheduler is single-process; one failed check can trigger an incident; historical health records have no retention policy; uptime is sample-based; and dependency changes can make historical incident snapshots stale. Service deletion spans multiple database operations rather than a single transaction. The graph does not model redundancy, traffic, retries or dependency criticality.
