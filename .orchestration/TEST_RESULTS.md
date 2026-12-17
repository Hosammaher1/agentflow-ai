# RELEASE01 · main

- New CLI login without the prior environment token · `vercel whoami`, `vercel teams ls`, `vercel project ls` and `vercel deploy --prod --project agentflow-ai --create-if-missing --yes` exited 0. Hobby deployment READY. The earlier explicit scope and dry run checks exited 1, resolved as described in the review log.
- [Live production QA on 5198545](https://github.com/Hosammaher1/agentflow-ai/actions/runs/50030441690) · npm ci, lint, typecheck, npm test, build and Chromium checks exited 0. 24/24 Vitest and 15/15 live Playwright cases passed, with the browser suite completing in 54.5 seconds. Unauthenticated requests to /, /agents, /playground/marketing, /playground/research, /approvals and /history returned HTTP 200.

## Earlier preview checks

- [Main ee4aa2e](https://github.com/Hosammaher1/agentflow-ai/actions/runs/50027884059) · npm ci, npm run lint, npm run typecheck, npm test, npm run build, npx playwright install --with-deps chromium and npm run test:e2e -- --reporter=list exited 0. 24 unit and integration tests passed and 15 Chromium preview cases passed in 51.3s.

- Production target validation via `npm.cmd run test:e2e -- --list` accepted an AgentFlow HTTPS hostname (exit 0, 15 discovered) and rejected an unrelated origin (expected exit 1). These are configuration checks only.

- [Merged main 10a88e7](https://github.com/Hosammaher1/agentflow-ai/actions/runs/50027347565) passed npm ci, lint, typecheck, unit and integration tests (24/24), build and Playwright (15/15 in 51.9s). All exited 0.
- Local release checks for ee4aa2e · `npm.cmd run lint`, `npm.cmd run typecheck`, `npm.cmd run test` (24 passed), `npm.cmd run build` and `npm.cmd run test:e2e -- --list` (15 discovered) each exited 0.
- Vercel CLI 69.4.0 · whoami exited 0, teams ls exited 1, project listing exited 1. Team and project API requests returned HTTP 403. No live checks ran with this credential.

## QA02 · 2026-12-17 · feat/agentflow-mvp

| Environment | Command | Outcome |
| --- | --- | --- |
| [Linux 1201813](https://github.com/Hosammaher1/agentflow-ai/actions/runs/50025602587) | `npm ci`, `npm run lint`, `npm run typecheck`, `npm test`, `npm run build`, `npx playwright install --with-deps chromium` | Each exited 0, 24 tests passed |
| Same runner, production preview | `npm run test:e2e -- --reporter=list` | Exit 0, 15 passed in 51.4s, 0 failed, 0 skipped |
| Windows workspace | `npm.cmd run lint`, `npm.cmd run typecheck`, `npm.cmd run build` | Each exited 0 |
| Windows workspace | `npm.cmd run test` | Exit 0, 24 passed in 4 files |
| Windows workspace | `npm.cmd run test:e2e -- --list` | Exit 0, 15 cases at 1201813 |
| Windows workspace | Node Vite preview API on 127.0.0.1 port 4193 | Exit 0, all five routes and an unknown route returned HTTP 200 and the production asset reference |
| [Linux 54ecc8b](https://github.com/Hosammaher1/agentflow-ai/actions/runs/50024763961) | `npm run test:e2e -- --reporter=list` | Exit 0, 14 passed in 51.6s. All 18 screenshots reviewed |
| Windows sandbox | `npm.cmd run test:e2e -- --output=test-results/qa02` | Exit 1, spawn EPERM before browser execution |
| [Linux candidate aa33033](https://github.com/Hosammaher1/agentflow-ai/actions/runs/49934883160) | `npm run test:e2e -- --reporter=list` | Exit 1, 10 passed and 2 failed in 51.8s. See [review](REVIEW_LOG.md) for both fixes |

For an independent Windows run outside the restricted environment, keep port 4173 free and run these commands from the repository root.

```powershell
npm.cmd ci
npx.cmd playwright install chromium
npm.cmd run build
npm.cmd run test:e2e
```

## Earlier R01 research update · 2026-12-17

npm.cmd run lint, typecheck, test (23/23 across 4 files) and build exited 0. Vite returned HTTP 200 for the new research module. The sandbox Playwright command exited 1 before executing tests (spawn EPERM). Browser verification of R01 remains pending.

# Release checks · 2026-12-17

[Hosammaher1/agentflow-ai](https://github.com/Hosammaher1/agentflow-ai) is public on main. Application commit 81f004a, portfolio commit d09e6cc.

| Check | Outcome |
|---|---|
| npm.cmd ci --cache .npm-cache --offline --no-audit --no-fund | Exit 0, 244 packages |
| npm.cmd run lint and npm.cmd run typecheck | Both exit 0 |
| npm.cmd run test | Exit 0, 17 passed in 4 files |
| npm.cmd run build | Exit 0, Vite production bundle |
| npm.cmd run test:e2e -- --list | Exit 0, 9 cases |
| External Chromium run reported by owner | 9/9 passed in 46.7 s, including E04. Last-run JSON reported passed with no failures. |
| npm.cmd run test:e2e -- --output=test-results/sandbox-recheck | Exit 1 before tests, Windows spawn EPERM. Separate from successful external run. |
| Vite preview API | Exit 0, HTTP 200 with production entry on five routes and unknown path |

The first external run passed 8/9. E04 originally matched three elements. The final run used the exact Retry button and retained all three assertions. No application or test code changed after the passing external run. Live hosting was outside this release.
