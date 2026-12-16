# Test strategy and release gates

Tests must be implemented and run by the coding agent. This document is a specification, not evidence of passing tests. Use Vitest for domain/store, Testing Library for UI, Playwright Chromium for critical browser flows. Add axe checks if compatible; manual accessibility review remains required. Use deterministic fixtures, isolated localStorage, fake timers in unit tests, no arbitrary sleeps in E2E (wait for observable state). Do not test implementation details or mock away the core behavior.

| ID | Layer | Scenario | Expected result |
|---|---|---|---|
| U01 | Unit | Legal and illegal transitions | Only allowed transitions; terminal states immutable |
| U02 | Unit | Start disabled agent / blank prompt / duplicate active run | Rejected with clear reason; no new run |
| U03 | Unit | Research scenario | Ordered events, one result, completed |
| U04 | Unit | Marketing scenario before decision | Awaiting approval, no action execution/result |
| U05 | Unit | Approve twice | Exactly one resume/action and completion |
| U06 | Unit | Reject then approve stale request | Rejected, no execution/result |
| U07 | Unit | Cancel running or pending run | Timers cleared, pending approval cancelled, no late events |
| U08 | Unit | Failure and retry | Failed original immutable, new linked successful run |
| U09 | Unit | Hydrate pending and terminal runs | Preserved, no duplicate approvals |
| U10 | Unit | Hydrate interrupted running run | Failed with retry, no zombie timers |
| U11 | Unit | Invalid storage and reset | Safe seed fallback, reset clears timers/state |
| U12 | Unit | KPI selectors | Correct totals, success rate including zero denominator, chart grouping |
| I01 | Integration | Agent create/edit/search/toggle | Correct UI/store updates, active disable blocked |
| I02 | Integration | Playground composer | Blank invalid, valid starts run, duplicate disabled |
| I03 | Integration | Approvals inline/list synchronization | Decision reflected in both and history |
| I04 | Integration | History filters and detail | Correct matching rows and event timeline; empty state |
| I05 | Integration | Loading/error/empty states | Meaningful feedback, recovery action available |
| E01 | Browser | Marketing task → approvals route → approve → history | Completed and result visible; KPI updates |
| E02 | Browser | Marketing task → reject | Rejected; no simulated action execution |
| E03 | Browser | Research task | Completes without approval |
| E04 | Browser | Failure → retry | Original failed, new run completed |
| E05 | Browser | Reload pending approval then decide | Pending survives, exactly one decision |
| E06 | Browser | Cancel active run | No late completion; history cancelled |
| E07 | Browser | Navigation and deep link refresh | All routes work; unknown route safe |
| E08 | Browser | Mobile 390px | Navigation drawer and primary workflow usable, no page overflow |
| M01 | Manual | 1440, 768, 390 viewport review | Consistent layout, no clipped controls, table overflow contained |
| M02 | Manual | Keyboard and focus | Tab order, visible focus, dialog Escape/return focus, no trap |
| M03 | Manual | Accessibility | Labels, status text, contrast WCAG AA targets, reduced motion |
| M04 | Manual | Browser console and network | No unexpected errors or real AI/email calls |
| M05 | Manual | All visible controls | Work or explicitly disabled with reason |
| M06 | Manual | Demo disclosure and README | Clearly simulated; reproducible setup and scenarios |

## Commands / mandatory gates
From repo root after implementation: `npm ci` (lockfile required), `npm run lint`, `npm run typecheck`, `npm run test`, `npx playwright install chromium` if needed, `npm run test:e2e`, `npm run build`. Configure Playwright webServer to start local app automatically. For production smoke use `npm run preview -- --host 127.0.0.1` and verify main flow and deep links; after authorized deployment repeat on live URL. Use real command outputs. No skipped mandatory tests without documented blocker; no release-ready claim if any mandatory test fails or is unrun. Aim for >=80% branch coverage of domain transitions if coverage tooling is available, but behavior matrix is the gate, not a fabricated metric.

## Evidence template
Date / commit / environment / command / exit code / passed-failed-skipped / evidence path / issue / retest outcome. Record in PROGRESS.md; store screenshots and reports under docs/evidence (avoid committing large generated reports). Classify P0 core broken/data integrity, P1 major UX/accessibility, P2 polish. Fix P0/P1 before release. P2 may be documented. Do not weaken assertions just to pass.
