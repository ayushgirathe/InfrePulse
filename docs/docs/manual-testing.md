# Manual testing

This is a reproducible checklist of expected behavior, not a record that every check passed. Use disposable accounts and service records for destructive tests. Hide credentials and tokens in screenshots.

## Setup and automated baseline

Configure `server/.env` and `client/.env` using their examples. Start `npm run dev` in each directory and open http://localhost:5173. Check http://localhost:5000/api/health for database connectivity.

Run `npm test` in `server`, and `npm test`, `npm run lint` and `npm run build` in `client`. The recorded baseline was 22 backend tests and 12 frontend tests passing, lint passing and build succeeding with bundle-size and directive warnings. Rerun after any changes.

## Functional checks

| Check | Expected behavior |
|---|---|
| Register, log in, refresh, log out | Valid credentials establish a session; protected routes require authentication. |
| Duplicate email, wrong password, short password | Appropriate validation or authentication error. |
| Create, edit, pause and delete a disposable service | Changes persist; paused services stop being scheduled; deleted service relationships and history are cleaned up. |
| Invalid endpoint, interval or threshold | Invalid input is rejected. |
| Create dependencies | Valid owned services can be connected; duplicate and self-dependencies are rejected. |
| Topology | Nodes and arrows match the registry and configured dependencies; selection updates diagnostics. |
| Health analytics | History and latency reflect collected checks; missing data is not shown as a measured value. |
| Failure simulation | Correct direct/indirect depths and blast radius; no service or incident mutation. |
| Incident journal | Open and resolved incidents are visible; filters and detail selection work. |

## Controlled failure and recovery

1. Register GitHub API (`https://api.github.com`), JSONPlaceholder API (`https://jsonplaceholder.typicode.com/posts/1`), HTTPBin API (`https://httpbin.org/status/200`) and Failure Test API (`https://httpbin.org/status/200`). Use a 30-second check interval and 2000 ms latency threshold.
2. Configure illustrative edges GitHub → JSONPlaceholder, GitHub → HTTPBin, JSONPlaceholder → Failure Test and HTTPBin → Failure Test.
3. Simulate Failure Test. Expect three impacts, two direct, one indirect and 100% blast radius.
4. Change Failure Test to `https://httpbin.org/status/503`. Wait for a scheduled check and dashboard refresh. Expect DOWN and one OPEN HIGH incident with three impacted services, assuming the endpoint returns 503 and the graph is already configured.
5. Wait for another failed check. Verify that a duplicate OPEN incident is not created.
6. Restore the 200 endpoint. Verify the next successful check resolves the incident. External availability and latency can affect observed results.

## Authorization and security

Use a second account and its own JWT. Verify service, dependency and incident lists exclude the first account's data. Attempt to read, edit, delete, retrieve history/statistics or simulate an original account's service ID; expect 404. Missing or invalid tokens should return 401. Malformed IDs and invalid request bodies should return 400. Test cross-owner dependency creation and incident access as well.

Verify private and loopback destinations are rejected by the monitoring helper using unit tests; do not probe real internal services. IP classifier tests do not constitute complete SSRF integration testing.

## Resilience and usability

Block `*localhost:5000/api/incidents*` in browser DevTools and refresh the dashboard. The original implementation may retain all old data on partial failure; if the recommended independent-result fix is implemented, successful sections should update while incident data is retained and an error is shown. Remove the block and verify recovery. Also check keyboard navigation, duplicate form submissions, empty states and backend unavailability. Record actual outcomes separately.
