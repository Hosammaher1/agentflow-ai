# AgentFlow AI — Coding agent operating contract

## Start every session
1. Read AGENTS.md, PROJECT_PLAN.md, PROGRESS.md and TEST_PLAN.md in that order.
2. Inspect git status, existing code, package.json and lockfile. Preserve user changes. Never reset or overwrite unrelated work.
3. Select the first unfinished task whose dependencies are done. Read the relevant `.agents/skills/<name>/SKILL.md` manually if your agent does not auto-discover skills. These are portable instructions, not installed tools.
4. Record task as IN_PROGRESS in PROGRESS.md before editing. Work in small coherent changes. Do not start another task until its acceptance criteria are checked.
5. Run relevant tests and update PROGRESS.md with actual commands, outcomes, files, blockers and next task. Never invent test results. Mark DONE only when criteria pass; otherwise BLOCKED or IN_PROGRESS.
6. At session end leave a reproducible handoff. Do not deploy, push, spend money or create external accounts without authorization. Local commits are optional; never commit secrets.

## Product constraints
Three-day portfolio MVP, 12–15 focused hours. English UI, desktop-first responsive SaaS. React + Vite + TypeScript strict + Tailwind + shadcn/ui where compatible + Lucide + Recharts + Zustand + React Router. npm and a single lockfile. Use supported stable mutually compatible versions; inspect installed versions before following version-specific setup. No backend, real authentication, API keys, real email sending or real AI calls. Explicit Demo mode label and README disclosure. Do not imply real customers or production usage.

## Engineering rules
- Use feature modules, typed domain models, reusable UI primitives and a single source of truth. No `any`, suppressed type errors, duplicated business rules or unnecessary abstractions.
- Use semantic HTML, accessible names, visible focus, keyboard navigation, contrast, reduced-motion support. Never communicate status by color alone.
- No dead controls. Implement, remove or explicitly disable with reason. No placeholder lorem ipsum, broken links or unlicensed assets.
- Use deterministic fixtures and injected clock/scheduler for tests. Persist only demo state, version storage and recover from invalid data. No sensitive data.
- Keep simulator separate from presentation. Approvals must block simulated actions until accepted. Reject must never execute the action. No hidden chain-of-thought UI; show observable execution events only.
- Prefer minimal dependencies. Do not change stack or scope without documenting decision and rationale. If time is tight cut optional features, not core quality gates.

## Definition of done
Task acceptance criteria pass; relevant tests pass; no new lint/type errors; PROGRESS.md updated. Release requires all mandatory gates in TEST_PLAN.md, a working build and honest README. If browser tooling or deployment credentials are unavailable, report blocker and leave exact commands; never claim completion.
