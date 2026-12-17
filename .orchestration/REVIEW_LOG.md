# RELEASE01 · Production review

Reviewed 18 production captures at 1440, 768 and 390 px. Twelve matched the earlier portfolio captures exactly. The six History and Playground views contain run timestamps. Empty activity, the first chart point, responsive records, approval decisions and the Demo mode label render as expected.

Verified the default team was on Hobby and had no existing AgentFlow project. An explicit scope option attempted to update a read-only CLI configuration. The default scope was already correct. The dry run required a linked project, so deployment used explicit project creation. The production alias returned the app without a login or redirect. All three published JavaScript and CSS assets matched the local production build byte for byte.

Confirmed the feature tip was a direct descendant of main and used a fast-forward without rewriting history. The Vercel configuration uses Vite, npm run build, dist and a catch-all index.html rewrite. The upload exclusion list covers local caches, orchestration files, credentials and reports. The optional Chromium target accepts AgentFlow Vercel HTTPS origins and retains same-origin network checks. No credentials are needed in CI.

## QA02 · Browser and release review

Final 1201813 · All 15 Chromium cases passed. Reviewed the last seven changed screenshots and confirmed the remaining eleven matched the reviewed files byte for byte. Verified all 18 portfolio PNG hashes against the CI artifact. The additional 390px case exercised a 1,000-character task, each status option, approval from History and a single delivery event. Axe also scanned create, navigation and run details dialogs. No blocking defects found. Tracked paths and common secret patterns checked. Browser state, logs and reports remain outside Git.

- P1 · Forty-two sample runs obscured local activity. Default and reset snapshots now contain three starter agents and no activity. Migration targets only numbered sample IDs and their approvals. The old generator is test-only.
- P1 · Disabled agents could be offered as launch targets. Overview selects an enabled agent or links to agent management. Empty Approvals selects an enabled marketing agent by name or offers setup. Busy agents explain why disabling is unavailable.
- P2 · Agent activity hid custom agents. The list now includes them and uses singular counts. Padded searches and invalid History status links no longer hide valid records. Playground retains the current agent and identifies its active navigation link.
- P2 · Reviewed six screenshots per size at 1440, 768 and 390 px from [the first run](https://github.com/Hosammaher1/agentflow-ai/actions/runs/49934883160). Mobile time wrapped mid-second and History required sideways scrolling. Keep timestamps together and reflow rows under visible field labels. Preserve native headers for assistive technology.
- Test defects · The filled textarea changed label matching. Target its accessible textbox role. Wait for cancellation in Playground and for the Approvals heading before checking the decision. Keep the separate run and decision assertions.

### Retest on 54ecc8b

Inspected all 18 captures. The empty view explains how activity appears. After one task the chart and recent row agree with the counts. Desktop shows three agent cards, tablet two per row and mobile one. All five fields fit within narrow History records, including the duration. Times remain intact even when adjacent tool text wraps. Pending actions show the recipient and full body above labeled buttons. Chips include text and labels remain legible against the dark surface.

Chromium exercised the five routes, drawer, forms, dialogs, keyboard focus, simulated failure, retry, cancellation, approvals, corrupt storage, reset, all four research categories and the loading fallback. The chart tooltip showed two starts and the success metric showed 50% after one completion and one cancellation. The evidence flow checked console and page errors, outbound traffic, page width and selected axe rules. No screen reader, physical device or exhaustive WCAG conformance assessment was performed.

GitHub reported a Node 20 action deprecation. Pinned three reviewed action revisions using the Node 24 runtime. Tailwind now scans the application source only so documentation changes cannot change the generated stylesheet.

## Earlier R01 research review

Reviewed Antigravity's pure response selector. Narrowed broad comparison and plan keywords, retained the onboarding example, and replaced software-specific defaults with labeled synthetic findings. Added mixed-intent, same-category, repeatability, persistence and Playground-to-History regressions. No network clients or extra dependencies.

# Release review · 2026-12-17

[Hosammaher1/agentflow-ai](https://github.com/Hosammaher1/agentflow-ai) · public main · implementation 81f004a

- M01 — Examined 15 Playwright captures for all five routes at 1440, 768 and 390 px. The chart curve is present at every width after correcting the capture timing. Agent cards move from three columns to two to one. The mobile history table scrolls inside its named region. The pending action, recipient, message and decisions remain legible. No release-blocking visual defect found.
- M02 — The external suite exercised keyboard opening, Escape and focus return on agent creation and run details, plus the navigation drawer at 390 and 768. Component tests covered keyboard navigation and cancel handling.
- M03 — External axe checks using wcag2a, wcag2aa and wcag21aa tags passed on the five route views at all three widths. Reviewed visible labels, text status indicators, chart text alternative, focus outlines and reduced-motion CSS including pseudo-elements. No separate screen-reader session or exhaustive manual conformance audit was performed.
- M04 — External evidence case reported no unexpected requests, console errors or page errors in the covered flow.
- M05/M06 — Reviewed control handlers, disabled states, reset confirmation, Demo mode disclosure and README against the implementation. The external and component suites cover core paths. No separate manual click-through of every control is claimed.

Antigravity provided shell styling and the transition map. Codex reviewed and integrated these, tested the scheduler and inspected the new evidence. No further UI change was required. The final application matches the externally tested build.
