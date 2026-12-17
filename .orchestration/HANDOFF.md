# Release handoff

RELEASE01 · [main](https://github.com/Hosammaher1/agentflow-ai/tree/main) now includes feat/agentflow-mvp and the live QA workflow. Vercel requires an account login with access to the Hobby team. In external PowerShell run `npx.cmd --yes vercel@latest login`. Never send a token. Confirm the CLI session can see the intended team and verify its plan before publishing. Check for an existing AgentFlow project before linking.

After deployment verify the assigned public origin, then run `gh workflow run qa.yml --ref main -f production_url="$liveUrl"`. Inspect all five deep links and the screenshot artifact before adding the verified URL to README and the release records. The push-triggered suite uses the local preview.

## Previous QA handoff

QA02 COMPLETED · 1201813 passed lint, types, build, 24 unit and integration tests and 15 Chromium tests. The following documentation commit adds the matching screenshots. No deployment or automatic merge.

The current implementation is on [feat/agentflow-mvp](https://github.com/Hosammaher1/agentflow-ai/tree/feat/agentflow-mvp). Default branch main has the earlier release. Follow [TEST_RESULTS.md](TEST_RESULTS.md) for the latest gates, CI links and Windows commands. Use a fresh context to view the empty dashboard. Reset demo clears local work after confirmation.

QA used temporary browser contexts. Do not clear unrelated localStorage. Old sample records are removed on hydration. Research responses and deliveries are simulations. Vercel SPA configuration is included. A live deployment and subsequent smoke test are separate from this feature branch.

## Historical handoff

R01 on feat/agentflow-mvp has 23 passing local tests. Run npm run build and npm run test:e2e outside the restricted browser sandbox. Earlier results below describe the initial release.

[Hosammaher1/agentflow-ai](https://github.com/Hosammaher1/agentflow-ai) is public. The default branch main contains the application (81f004a) and portfolio evidence (d09e6cc). See [release checks](TEST_RESULTS.md) and [review](REVIEW_LOG.md).

Use npm ci, npm run dev and the [README](../README.md) demo steps. Build before running Playwright. Use a browser-capable environment for Chromium. The owner verified all nine browser tests externally. All 17 local tests passed.

Vercel configuration is included. No hosted URL exists. If deployment is authorized, refresh the five routes on the deployed site and repeat approval, rejection and retry before listing a live demo.
