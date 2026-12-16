# AgentFlow AI — 3-day implementation specification

## Goal and audience
A portfolio-grade AI agent operations console for a SaaS operator. Demonstrate UI/UX, frontend engineering, human-in-the-loop workflows, state management and testing. This is a functional simulation, not an AI backend. Success: a reviewer can complete the core workflow in under two minutes without instructions.

## Scope and navigation
| Route | Required experience |
|---|---|
| `/` | Overview: four KPI cards, 7-day activity chart, recent runs, links to details |
| `/agents` | Three seeded agents, search, status filter, enable/disable, create/edit basic name and description, launch playground |
| `/playground/:agentId` | Task composer, suggested tasks, observable execution timeline, result, cancel/retry, approval card |
| `/approvals` | Pending and resolved approvals, inspect action and payload, approve/reject, empty state |
| `/history` | Search/filter runs, status, agent, duration, detail drawer with timeline |
| `*` | Accessible not-found page and return link |

No settings, authentication, backend, real integrations, billing or workflow builder. Optional only after release gates: light theme, export JSON, additional charts. Do not implement decorative controls without behavior.

## UX and visual system
English interface. Brand AgentFlow AI; use Inter or system fallback. Dark neutral background #09090B, surface #18181B, text #F4F4F5, muted #A1A1AA, accent #8B5CF6, success #22C55E, warning #F59E0B, error #EF4444. Verify contrast for actual foreground/background pairs; use lighter accent text where needed. 4/8px spacing rhythm, 8–12px radii, restrained borders, no gratuitous gradients or glass effects. Sidebar 240px desktop, collapsible drawer on small screens; header with breadcrumbs and Demo mode. Content max width around 1440px. At 390px stack cards and panels, tables scroll within container only. Design desktop 1440 and mobile 390 wireframes before implementation (Figma if available; otherwise documented wireframes). Consistent badges, buttons, inputs, dialogs, skeletons and empty/error states. Use Lucide icons, accessible labels and text tooltips where needed.

## Core user story
Select Marketing Agent → submit suggested task “Draft a campaign email and request approval” → observe queued/running events → pending approval displays recipient, subject and simulated action → navigate to Approvals or approve inline → resume run → completed result → inspect history. Rejection ends run without executing action. Research Agent supports a no-approval task. A documented demo failure scenario supports retry. All actions are simulated; no outbound calls.

## Domain contract
- Agent: id, name, description, kind (`research|marketing|operations`), enabled, createdAt.
- Run: id, agentId, prompt, scenario, status (`queued|running|awaiting_approval|completed|failed|rejected|cancelled`), createdAt, updatedAt, finishedAt?, events[], result?, error?, retryOf?.
- Event: id, timestamp, type (`queued|started|tool_started|tool_completed|approval_requested|approved|rejected|completed|failed|cancelled`), label, safe details?.
- Approval: id, runId, actionLabel, payload (typed demo recipient/subject/body), status (`pending|approved|rejected|cancelled`), createdAt, resolvedAt?.
- Scenarios: research success; marketing approval; deterministic failure (retry succeeds); arbitrary nonempty input maps to selected agent default. No pretend LLM output; label generated fixture results.
- State transitions: queued → running → completed/failed/awaiting_approval; awaiting_approval → running on approve, rejected on reject; queued/running/awaiting_approval → cancelled. Terminal states immutable. Retry creates new run linked to old run. One active run per agent; disabled agents cannot start new runs. Disabling an agent with active run is blocked with explanation. Approve/reject is idempotent; stale decisions are ignored. Cancel resolves pending approval as cancelled and clears timers. No completion after cancellation/rejection.
- Persistence: versioned localStorage, validate on hydration; invalid schema falls back to seeds with nonfatal notice. On reload resume queued/running via deterministic scheduler (or mark interrupted as failed with retry; choose latter for MVP), preserve pending approvals. Persist terminal history. No duplicate events or approvals. Reset demo with confirmation and cancel all active timers.
- KPI definitions: total runs, completed / terminal runs (zero denominator → 0%), pending approvals, enabled agents. Chart uses seeded + actual run timestamps grouped by day; use consistent local date handling. History derives from same store; no hardcoded KPI values.

## Suggested architecture
```
src/
  app/          router, shell, providers
  components/   shared UI and layout
  features/     overview, agents, playground, approvals, history
  domain/       types, transitions, selectors
  simulation/   scenarios, scheduler, fixtures
  store/        Zustand store and persistence
  lib/          formatting, validation
  test/         setup, test helpers
  main.tsx
 e2e/           Playwright specs
 docs/          wireframes, screenshots, release notes
```
Use `npm run dev`, `npm run lint`, `npm run typecheck`, `npm run test` (non-watch), `npm run test:e2e`, `npm run build`. Configure Vitest + Testing Library + Playwright. Use native accessible components or compatible shadcn primitives. Keep fixtures and timers injectable; use fake timers for unit tests. Use SPA rewrite for deployment and verify deep links.

## Task backlog (ordered; 12h45m total target)
| ID | Day | Time | Depends | Skill | Deliverable / acceptance |
|---|---|---:|---|---|---|
| D1-01 | 1 | 45m | — | ui-design | Wireframes for all five routes, tokens, primary workflow; document in docs/design.md |
| D1-02 | 1 | 45m | D1-01 | frontend-engineering | Scaffold, scripts, router, lint/typecheck/test setup; initial build passes |
| D1-03 | 1 | 60m | D1-02 | frontend-engineering | Responsive shell, reusable primitives, keyboard navigation, 404 |
| D1-04 | 1 | 60m | D1-02 | agent-simulation | Typed fixtures, transitions, store, persistence, selector unit tests |
| D1-05 | 1 | 60m | D1-03,D1-04 | ui-design | Overview and agents pages; search/filter, create/edit, toggle, launch work |
| D2-01 | 2 | 90m | D1-04 | agent-simulation | Scheduler and three scenarios; cancellation/retry/idempotence tests |
| D2-02 | 2 | 90m | D2-01,D1-03 | frontend-engineering | Playground composer, events, loading, result, inline approval, error/retry |
| D2-03 | 2 | 60m | D2-02 | frontend-engineering | Approvals list and detail, history search/filter/drawer; synchronized state |
| D2-04 | 2 | 45m | D2-03 | quality-assurance | Integration tests and first end-to-end happy/reject flows |
| D3-01 | 3 | 75m | D2-04 | quality-assurance | Full mandatory test matrix, fix failures, verify reload and deep links |
| D3-02 | 3 | 60m | D3-01 | ui-design | Visual review 1440/768/390, accessibility, no dead controls or overflow |
| D3-03 | 3 | 45m | D3-02 | delivery | Production build, README, deployment config, screenshots, release checklist |
| D3-04 | 3 | 30m | D3-03 | delivery | Portfolio case study, demo script, deploy if authorized, smoke test live URL |

Total planned 12h45m. Timeboxes are estimates, not promises. If delayed: simplify chart to one series, use basic create/edit dialog, remove optional polish; retain five routes and core approve/reject, failure/retry, persistence and test gates. If a gate cannot pass, report incomplete rather than hiding it.

## Release artifacts
Working repository, lockfile, tests, README with setup and demo scenarios, screenshots (overview/playground/approvals), 60–90 second demo script, concise portfolio case study (problem, design decisions, implementation, tests, limitations), live URL if deployment authorized. No fake Figma link or fake test coverage.
