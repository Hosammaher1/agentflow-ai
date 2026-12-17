import { defineConfig } from "@playwright/test";
const live = process.env.AGENTFLOW_LIVE_URL;
if (
  live &&
  !/^https:\/\/agentflow-ai(?:-[a-z0-9-]+)?\.vercel\.app\/?$/.test(live)
)
  throw new Error("Expected an AgentFlow HTTPS production origin on Vercel");
const baseURL = live || "http://127.0.0.1:4173";
export default defineConfig({
  testDir: "e2e",
  use: { baseURL },
  webServer: live
    ? undefined
    : {
        command: "npm run preview -- --host 127.0.0.1 --strictPort",
        url: baseURL,
      },
  workers: 2,
});
