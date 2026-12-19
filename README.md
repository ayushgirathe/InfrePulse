# InfraPulse

**Understand service health. Trace dependencies. Investigate failures.**

A full-stack MERN observability workspace for automated HTTP monitoring, dependency-aware failure impact analysis and incident investigation.

![MERN](https://img.shields.io/badge/Stack-MERN-626d42) ![Tests](https://img.shields.io/badge/Baseline_tests-34_passed-397451) ![Build](https://img.shields.io/badge/Production_build-passed-397451) ![Code0](https://img.shields.io/badge/Development_review-Code0-626d42)

[Overview](#overview) · [Features](#features) · [Architecture](#architecture) · [Setup](#setup-and-running) · [Demo](#application-demonstration) · [Verification](#verification) · [Code0 experience](#ai-development-experience--using-code0)

## Overview

Modern applications depend on multiple services. A failed dependency can affect otherwise healthy upstream services, making individual endpoint checks insufficient for understanding potential impact. InfraPulse combines periodic HTTP checks with a directed dependency graph to help users investigate failures and estimate their blast radius.

The application provides an integrated workbench for service registration, health analytics, topology exploration, read-only failure simulation and incident management. Potential dependency impact is distinguished from observed HTTP health; it is not proof of a cascading outage.

For the AI-assisted review and evidence, see [Code0 experience](#ai-development-experience--using-code0).

## Application Demonstration

Please allow a few seconds for the demo GIF to load.

![InfraPulse application demonstration](attachments/demo.gif)

## Features

| Module | Functionality |
| --- | --- |
| Workspace access | Registration, login, JWT authentication and owner-scoped resources |
| Service registry | Create, edit, pause, resume and delete monitored HTTP services |
| Infrastructure topology | Interactive directed graph, service selection, zoom, pan and impact overlay |
| Dependency management | Define and remove service dependencies; reject duplicate and self-dependencies |
| Health monitoring | Scheduled HTTP checks, configurable intervals and latency thresholds, UP / DEGRADED / DOWN classification |
| Diagnostic analytics | Recent health history, response-time chart and 24-hour sample-based uptime |
| Failure laboratory | Read-only BFS simulation, direct and indirect impact, propagation depth and blast radius |
| Incident journal | Automatic incident creation and recovery, severity, duration, filtering and impact snapshots |

## Technologies

| Layer | Technologies |
| --- | --- |
| Frontend | React, Vite, Tailwind CSS, React Router, Axios |
| Visualization | React Flow, Dagre, Recharts, Lucide React |
| Backend | Node.js, Express, node-cron |
| Database | MongoDB Atlas, Mongoose |
| Authentication and validation | JWT, bcryptjs, Zod, Helmet, express-rate-limit |
| HTTP destination validation | ipaddr.js, Node HTTP/HTTPS and DNS modules |
| Verification | Node built-in test runner, ESLint, Thunder Client |
| Development review | Code0 in VS Code |

## Architecture

InfraPulse uses a modular monolith: a React client communicates with a single Express backend, which owns persistence, monitoring and dependency analysis.

```mermaid
flowchart TD
    UI[React Observatory] -->|Axios REST requests + JWT| API[Express routes]
    API --> AUTH[Authentication and validation]
    AUTH --> CTRL[Controllers]
    CTRL --> DB[(MongoDB)]
    CTRL --> BFS[Reverse dependency BFS]
    CRON[Scheduled monitoring job] --> MON[Monitoring service]
    MON --> HTTP[Validated HTTP request]
    HTTP --> EXT[Public service endpoint]
    MON --> DB
    MON --> INC[Incident service]
    INC --> BFS
    INC --> DB
```

The browser polls workspace data every 15 seconds. The backend independently schedules monitoring cycles every 15 seconds, checks services whose configured interval has elapsed and processes checks in batches of five. A failed check can create an open incident; a subsequent UP or DEGRADED result resolves it. A partial unique database index helps prevent duplicate open incidents for a service.

### Repository layout

```text
client/src/
  components/     Workbench, graph, diagnostics and management UI
  context/        Authentication state
  hooks/          Workspace polling and data retrieval
  layouts/        Application shell
  pages/          Login, registration and dashboard
  services/       Axios client and API wrappers
  styles/         Workbench design system
  utils/          Graph layout and formatting
server/src/
  config/         MongoDB connection
  controllers/    HTTP request handlers
  jobs/           Scheduled monitoring
  middleware/     Authentication, validation and error handling
  models/         Mongoose schemas
  routes/         REST endpoints
  services/       Monitoring, graph traversal and incidents
  utils/          Supporting utilities
  validators/     Request schemas
```

### Data model

| Collection | Responsibility |
| --- | --- |
| Users | Account identity and password hashes |
| Services | Owner, endpoint, monitoring settings and current health |
| Dependencies | Directed source-to-target service relationships |
| HealthChecks | Timestamped status, latency and HTTP result |
| Incidents | Failure origin, severity, impact snapshot and recovery timestamps |

### Dependency-aware failure analysis

An edge `A → B` means A depends on B. When B fails, the system traverses the reverse graph to discover services that may be affected. Breadth-first search uses a visited set to avoid cycles and duplicate results and computes the shortest dependency distance. Traversal takes O(V + E) time and O(V + E) auxiliary space including the reverse adjacency structure.

```mermaid
flowchart TD
    A[GitHub API] --> B[JSONPlaceholder API]
    A --> C[HTTPBin API]
    B --> D[Failure Test API]
    C --> D
    style D fill:#f8eee7,stroke:#b64032,color:#292c27
    style B fill:#faf5e9,stroke:#ac762d,color:#292c27
    style C fill:#faf5e9,stroke:#ac762d,color:#292c27
    style A fill:#e3e5db,stroke:#626d42,color:#292c27
```

These are illustrative user-defined relationships, not claims about the actual dependencies of the public APIs.

For failure of D: B and C are direct impacts (depth 1), A is an indirect impact (depth 2), and A is counted only once. Blast radius is `impacted services / (total services - 1) × 100`, or zero for a single-service workspace. This example yields 100% potential blast radius.

## Setup and running

Prerequisites: a Node.js version supported by the installed Vite release (a current compatible LTS is recommended), npm, Git and a MongoDB connection. For Atlas, create a database user and allow your development IP address.

Clone this repository using its GitHub Code menu and open the cloned directory in VS Code.

### Backend

```powershell
cd server
npm ci
Copy-Item .env.example .env
```

Configure `server/.env` locally:

```dotenv
PORT=5000
MONGODB_URI=<your-mongodb-connection-string>
JWT_SECRET=<your-random-secret>
JWT_EXPIRES_IN=1d
```

Generate a random secret with:

```sh
node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
```

Never commit the populated `.env` file.

```sh
npm run dev
```

### Frontend (second terminal, from repository root)

```powershell
cd client
npm ci
Copy-Item .env.example .env
```

Set `VITE_API_URL=http://localhost:5000/api` in `client/.env`, then run:

```sh
npm run dev
```

Open http://localhost:5173 and register an account. The backend health endpoint is http://localhost:5000/api/health. The local CORS configuration expects the frontend on port 5173.

### Reproduce the demonstration

Register these services with a 30-second check interval and 2000 ms latency threshold:

| Name | Endpoint |
| --- | --- |
| GitHub API | `https://api.github.com` |
| JSONPlaceholder API | `https://jsonplaceholder.typicode.com/posts/1` |
| HTTPBin API | `https://httpbin.org/status/200` |
| Failure Test API | `https://httpbin.org/status/503` |

Create the four directed relationships shown in the architecture diagram. Simulate failure of Failure Test API to observe two direct and one indirect impact. To demonstrate recovery, edit its endpoint to the HTTP 200 URL and wait for the next successful check. Public endpoint availability and latency may vary.

## API overview

Protected routes require a Bearer JWT.

| Method | Route | Purpose |
| --- | --- | --- |
| POST | `/api/auth/register`, `/api/auth/login` | Account access |
| GET | `/api/auth/me` | Current user |
| GET, POST | `/api/services` | List or register services |
| GET, PATCH, DELETE | `/api/services/:id` | Inspect or manage a service |
| GET | `/api/services/:id/history`, `/api/services/:id/stats` | Health history and statistics |
| GET, POST | `/api/dependencies` | List or create dependencies |
| DELETE | `/api/dependencies/:id` | Remove dependency |
| GET | `/api/graph` | Topology |
| GET | `/api/graph/simulate/:id` | Read-only failure simulation |
| GET | `/api/incidents`, `/api/incidents/:id` | Incident investigation |
| GET | `/api/health` | API and database health |

## Verification

The following baseline results were independently observed before the Code0 review:

| Check | Result |
| --- | --- |
| Backend unit tests | 22 passed, 0 failed |
| Frontend utility tests | 12 passed, 0 failed |
| ESLint | Passed |
| Vite production build | Passed, with non-blocking bundle and dependency warnings |

Run `npm test` from both `server/` and `client/`. From `client/`, run `npm run lint` and `npm run build`. To preview the build, stop the Vite development server and run `npm run preview -- --port 5173 --strictPort` while the backend is running.

Tests cover BFS traversal, cycles, duplicate paths, shortest distance, health classification, IP validation, severity and incident formatting. They are not a comprehensive integration or browser test suite.

## Security and limitations

- Passwords are hashed using bcryptjs; JWT authentication and owner filters restrict protected resources. Full cross-user integration testing remains to be documented.
- HTTP monitoring validates protocols, ports and resolved addresses, pins a validated destination and does not follow redirects automatically. These measures reduce SSRF risk but are not a complete security guarantee; production use requires further testing and network egress controls.
- JWTs are stored in browser localStorage for this MVP; a production system should evaluate secure HTTP-only cookie sessions and associated protections.
- Monitoring is single-process, with no distributed scheduler or high-availability guarantee. A single failed check can trigger an incident.
- Uptime is calculated from observed samples, not continuous availability. Incident impact is a snapshot of potential dependency effects.
- History and incident views are bounded, while database retention is not yet automated. Service deletion spans multiple operations rather than an atomic transaction.
- Dependency simulation does not model redundancy, fallback paths or actual downstream outage confirmation.

## Additional Documentation

| Document | Description |
|----------|-------------|
| [Failure Impact Analysis](docs/failure-impact-analysis.md) | Dependency graph, reverse BFS algorithm, monitoring engine and incident lifecycle. |
| [Manual Testing](docs/manual-testing.md) | Functional, security and failure-recovery verification procedures. |
| [Code0 Activity Log](docs/code0-activity-log.md) | AI-assisted development activities, findings and verification outcomes. |

## AI Development Experience — Using Code0

I used Code0 inside VS Code during the post-implementation review of InfraPulse to explore architecture, trace monitoring logic, inspect repository relationships, identify reliability improvements and review automated tests. Code0 is a development tool, not a runtime feature of InfraPulse. The following activities distinguish source-level findings from executed tests and proposed changes.

### 1. Understanding the MERN architecture

I asked Code0 to explain the application using actual source references. It traced dashboard loading through `useWorkspace`, `fetchServices`, the Axios JWT interceptor, Express routing, authentication middleware and the owner-scoped Mongoose query. The initial answer was too focused on file inventory, highlighting the value of more focused workflow prompts. The key ownership check is `Service.find({ ownerId: req.user._id })`. This activity provided a concrete request-flow explanation; source inspection alone does not establish runtime isolation.

![Code0 architecture review](attachments/screenshots/code0/architecture.png)

### 2. Tracing monitoring and failure impact

I used Code0 to explore the scheduled monitoring workflow, dependency traversal and incident lifecycle. The relevant implementation connects the scheduled job, HTTP health classification, reverse-graph BFS and incident persistence. A useful independent reference is the four-service demonstration: failure of the shared dependency should produce two direct impacts and one indirect impact, without counting the same service twice. Potential impact is distinct from observed service failure. This activity is documented as a source-level workflow review, not a new integration test.

![Code0 monitoring workflow](attachments/screenshots/code0/monitoring-workflow.png)

### 3. Exploring Functions and the code graph

I explored Code0's Functions and Graph views to understand repository structure beyond individual files. The screenshots record the visual exploration. These views complement source inspection by helping navigate relationships between modules; they do not establish that a particular runtime workflow executes successfully.

![Code0 Functions view](attachments/screenshots/code0/functions-1.png)

![Code0 expanded Functions view](attachments/screenshots/code0/functions-2.png)

![Code0 code graph](attachments/screenshots/code0/code-graph.png)

### 4. Identifying dashboard resilience improvements

I asked Code0 to review the frontend for practical improvements without changing its visual design. It identified potential duplicate authentication submissions, all-or-nothing dashboard refresh handling and possible topology keyboard-accessibility gaps. Its recommended improvement was to process the three `Promise.allSettled` results independently in `useWorkspace.js`.

The original logic discarded successful responses when a sibling request failed. Independent handling would allow successful sections to update while retaining the previous data for failed sections. This is a useful graceful-degradation improvement, although independently refreshed sections may temporarily represent different snapshots. The other findings require runtime or library-specific verification. This activity records the recommendation; implementation and runtime verification are not claimed here.

![Code0 improvement review](attachments/screenshots/code0/improvement-review.png)

### 5. Reviewing automated tests and coverage gaps

I asked Code0 to compare the graph, monitoring and incident utility tests with their implementations. It identified weak graph assertions and suggested HTTP status boundaries, additional IP ranges and timestamp formatting edge cases.

One proposed test expectation was incorrect: with A → B, B → C, C → A and A → C, failure of C must classify both A and B as direct impacts at depth 1. This follows from the direction of the dependency edges, rather than the AI's proposed indirect classification for B. The correction illustrates the importance of independently evaluating AI-generated assertions.

The additional tests remain future work. Code0 inspected the suites but did not execute them during this review. The independently executed baseline was 22 backend and 12 frontend tests passing; no measured coverage percentage is claimed.

![Code0 test coverage review](attachments/screenshots/code0/test-review.png)


