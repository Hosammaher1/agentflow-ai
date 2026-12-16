# Release handoff

R01 on feat/agentflow-mvp has 23 passing local tests. Run npm run build and npm run test:e2e outside the restricted browser sandbox. Earlier results below describe the initial release.

[Hosammaher1/agentflow-ai](https://github.com/Hosammaher1/agentflow-ai) is public. The default branch main contains the application (81f004a) and portfolio evidence (d09e6cc). See [release checks](TEST_RESULTS.md) and [review](REVIEW_LOG.md).

Use npm ci, npm run dev and the [README](../README.md) demo steps. Build before running Playwright. Use a browser-capable environment for Chromium. The owner verified all nine browser tests externally. All 17 local tests passed.

Vercel configuration is included. No hosted URL exists. If deployment is authorized, refresh the five routes on the deployed site and repeat approval, rejection and retry before listing a live demo.
