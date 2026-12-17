import { test, expect, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

const button = (page: Page, name: string) =>
  page.getByRole("button", { name, exact: true });
const link = (page: Page, name: string) =>
  page.getByRole("link", { name, exact: true });
async function submit(page: Page, task: string) {
  await page.getByRole("textbox", { name: "Task", exact: true }).fill(task);
  await button(page, "Run task").click();
}
async function audit(page: Page) {
  const axe = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
    .analyze();
  expect(axe.violations).toEqual([]);
}
test("Clean workspace, forms, toggles, filters and confirmed reset", async ({
  page,
}) => {
  await page.goto("/");
  await expect(
    page.getByRole("link", { name: /Total runs/ }).locator("strong"),
  ).toHaveText("0");
  await expect(
    page.getByRole("link", { name: /Success rate/ }).locator("strong"),
  ).toHaveText("0%");
  await audit(page);
  await link(page, "View history").click();
  await expect(page.getByText("No runs yet")).toBeVisible();
  await audit(page);
  await link(page, "Choose an agent").click();
  await button(page, "Create agent").click();
  await audit(page);
  await button(page, "Save agent").click();
  await expect(page.getByLabel("Name", { exact: true })).toBeFocused();
  await page.getByLabel("Name", { exact: true }).fill("   ");
  await page.getByLabel("Description").fill("Test operations");
  await page.getByLabel("Behavior").selectOption("operations");
  await button(page, "Save agent").click();
  await expect(page.getByRole("alert")).toContainText("Enter");
  await page.getByLabel("Name", { exact: true }).fill("research agent");
  await button(page, "Save agent").click();
  await expect(page.getByRole("alert")).toContainText("unique");
  await page.getByLabel("Name", { exact: true }).fill("Service desk");
  await button(page, "Save agent").click();
  await page.getByLabel("Search agents").fill("  Service  ");
  await button(page, "Edit").click();
  await page.getByLabel("Name", { exact: true }).fill("Support desk");
  await button(page, "Save agent").click();
  await page.reload();
  const card = page.locator("section").filter({ hasText: "Support desk" });
  await card.getByText("Disable", { exact: true }).click();
  await page.getByLabel("Agent status").selectOption("false");
  await expect(page.getByRole("heading", { level: 2 })).toHaveCount(1);
  await expect(card.getByRole("link")).toHaveCount(0);
  await card.getByText("Enable", { exact: true }).click();
  await page.getByText(/Clear filters/).click();
  await card.getByRole("link").click();
  await button(page, "Run task").click();
  await expect(page.getByRole("alert")).toContainText("Enter a task");
  await page.getByRole("button", { name: /Review the weekly/ }).click();
  await button(page, "Run task").click();
  await expect(page.getByRole("status")).toHaveText("completed");
  await expect(page.getByText(/12 open tickets/)).toBeVisible();
  await link(page, "Overview").click();
  await expect(page.getByRole("link", { name: /Support desk/ })).toContainText(
    "1 run",
  );
  await page.getByRole("link", { name: /Success rate/ }).click();
  await expect(page.getByLabel("Run status")).toHaveValue("completed");
  await page
    .getByLabel("Filter agent")
    .selectOption({ label: "Research Agent" });
  await page.getByText(/Clear filters/).click();
  await page.getByLabel("Search runs").fill("weekly");
  await page.getByLabel("Run status").selectOption("completed");
  await expect(page.getByRole("row")).toHaveCount(2);
  await page.getByRole("table").getByRole("button").click();
  await button(page, "Close").click();
  await page.goto("/history?status=unknown");
  await expect(page.getByLabel("Run status")).toHaveValue("");
  await expect(page.getByRole("row")).toHaveCount(2);
  page.once("dialog", (d) => d.dismiss());
  await button(page, "Reset demo").click();
  await expect(page.getByRole("row")).toHaveCount(2);
  page.once("dialog", (d) => d.accept());
  await button(page, "Reset demo").click();
  await expect(page.getByText("No recent runs yet")).toBeVisible();
  await page.reload();
  await expect(page.getByText("Support desk")).toHaveCount(0);
  await expect(
    page.evaluate(() => JSON.parse(localStorage.getItem("agentflow.demo.v1")!)),
  ).resolves.toMatchObject({ runs: [], approvals: [] });
});
test("Research categories, timeline, direct navigation and error recovery", async ({
  page,
}) => {
  await page.goto("/playground/unknown");
  await page.getByText(/Return to agents/).click();
  await link(page, "Playground").click();
  await page.getByLabel("Select agent").selectOption("research");
  await expect(
    page.getByRole("link", { name: "Playground", exact: true }),
  ).toHaveAttribute("aria-current", "page");
  for (const [prompt, category] of [
    ["Analyze competitors to Notion", "Competitor analysis"],
    ["Market research for bicycles", "Market research"],
    ["Compare prices for CRM tools", "Pricing comparison"],
    ["Research community gardens", "General research"],
  ]) {
    await submit(page, prompt);
    await expect(page.getByRole("status")).toHaveText("running");
    await expect(page.getByRole("status")).toHaveText("completed");
    await expect(page.getByRole("list")).toContainText(category);
    await expect(page.getByText(/Demo data ·/)).toContainText(prompt);
  }
  await page.reload();
  await expect(page.getByText(/Demo data ·/)).toContainText(
    "community gardens",
  );
  await submit(page, "Retry after reload");
  await page.reload();
  await expect(page.getByRole("alert")).toContainText("interrupted");
  await button(page, "Retry").click();
  await expect(page.getByRole("status")).toHaveText("completed");
  await link(page, "History").click();
  await page.getByRole("row").nth(1).getByRole("button").click();
  await button(page, "View original run").click();
  await expect(page.getByRole("status")).toHaveText("failed");
  await page.evaluate(() =>
    localStorage.setItem("agentflow.demo.v1", "{broken"),
  );
  await page.reload();
  await expect(page.getByRole("alert")).toContainText("restored");
  await expect(page.getByText("No runs yet")).toBeVisible();
});
test("Pending approval blocks disable, history decision and cancellation stay synchronized", async ({
  page,
}) => {
  await page.goto("/");
  await page.getByRole("link", { name: /Pending approvals/ }).click();
  await page.getByText(/Open Marketing Agent/).click();
  await submit(page, "Introduce the campaign");
  await expect(button(page, "Approve")).toBeVisible();
  await link(page, "Agents").click();
  await expect(
    page
      .locator("section")
      .filter({ hasText: "Marketing Agent" })
      .getByRole("button", { name: "Disable" }),
  ).toBeDisabled();
  await page.getByRole("link", { name: /Approvals/ }).click();
  await page.getByRole("link", { name: /Introduce the campaign/ }).click();
  await button(page, "Reject").click();
  await expect(page.getByRole("status")).toHaveText("rejected");
  await page.keyboard.press("Escape");
  await link(page, "Overview").click();
  await page.getByRole("link", { name: /Introduce the campaign/ }).click();
  await expect(page.getByRole("dialog")).toContainText("Rejected by operator");
  await button(page, "Close").click();
  await link(page, "Playground").click();
  await submit(page, "Cancel this request");
  await expect(button(page, "Approve")).toBeVisible();
  await button(page, "Cancel run").click();
  await expect(page.getByRole("status")).toHaveText("cancelled");
  await link(page, "Approvals").click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Approvals");
  await expect(page.getByText("cancelled", { exact: true })).toBeVisible();
  await expect(button(page, "Approve")).toHaveCount(0);
});

test("Mobile drawer, disabled agents, empty actions and unknown route", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/missing");
  await link(page, "Return to overview").click();
  await page.getByRole("link", { name: /Enabled agents/ }).click();
  await page.getByLabel("Agent status").selectOption("true");
  for (let i = 0; i < 3; i++) await button(page, "Disable").first().click();
  await page.getByText(/Clear filters/).click();
  const menu = button(page, "Open navigation");
  await menu.focus();
  await page.keyboard.press("Enter");
  await expect(button(page, "Close")).toBeFocused();
  await audit(page);
  await page.keyboard.press("Escape");
  await expect(menu).toBeFocused();
  await menu.click();
  await link(page, "Overview").click();
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await expect(link(page, "Enable an agent")).toHaveAttribute(
    "href",
    "/agents",
  );
  await page.getByRole("link", { name: /No pending approvals/ }).click();
  await page.getByText(/Enable a marketing agent/).click();
  await expect(page).toHaveURL(/\/agents$/);
  await menu.click();
  await link(page, "Playground").click();
  await expect(page.getByLabel("Task", { exact: true })).toBeDisabled();
  await page.getByText(/Enable in Agents/).click();
  await button(page, "Enable").first().click();
  await menu.click();
  await link(page, "Overview").click();
  await link(page, "Run an agent").click();
  await expect(page.getByLabel("Select agent")).toHaveValue("research");
});

test("Keyboard focus, reduced motion, chart loading and exact local metrics", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await page.keyboard.press("Tab");
  await expect(link(page, "Overview")).toBeFocused();
  await expect(link(page, "Overview")).toHaveCSS("outline-style", "solid");
  await page.getByRole("link", { name: /Research Agent/ }).click();
  await submit(page, "Research ports");
  await expect(page.getByRole("status")).toHaveText("running");
  await expect
    .poll(() =>
      page
        .getByRole("status")
        .evaluate((el) => getComputedStyle(el, "::before").animationName),
    )
    .toBe("none");
  await expect(page.getByRole("status")).toHaveText("completed");
  await submit(page, "Second task");
  await button(page, "Cancel run").click();
  let release!: () => void;
  const gate = new Promise<void>((resolve) => {
    release = resolve;
  });
  await page.route("**/ActivityChart-*.js", async (route) => {
    await gate;
    await route.continue();
  });
  await link(page, "Overview").click();
  try {
    await expect(page.getByText("Loading activity…")).toBeVisible();
  } finally {
    release();
  }
  await expect(page.locator(".recharts-area-dot")).toHaveCount(7);
  const dot = await page.locator(".recharts-area-dot").last().boundingBox();
  if (!dot) throw new Error("Missing activity point");
  await page.mouse.move(dot.x + dot.width / 2 - 2, dot.y + dot.height / 2 + 8);
  await expect(page.locator(".recharts-tooltip-wrapper")).toContainText(
    /runs\s*:\s*2/,
  );
  await expect(
    page.getByRole("link", { name: /Success rate/ }).locator("strong"),
  ).toHaveText("50%");
  await page.getByRole("link", { name: /Total runs/ }).click();
  await expect(page.getByRole("row")).toHaveCount(3);
});

test("Approve in History and filter the same run across states", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/playground/marketing");
  await submit(page, "Review " + "a".repeat(993));
  await expect(button(page, "Approve")).toBeVisible();
  await page.goto("/history");
  const status = page.getByLabel("Run status");
  for (const value of [
    "queued",
    "running",
    "cancelled",
    "failed",
    "rejected",
    "completed",
  ]) {
    await status.selectOption(value);
    await expect(page.getByText(/No matching runs/)).toBeVisible();
  }
  await status.selectOption("awaiting_approval");
  await page.getByLabel("Filter agent").selectOption("marketing");
  const table = page.getByRole("region", { name: "Run records" });
  expect(await table.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(
    true,
  );
  await table.getByRole("button").click();
  const dialog = page.getByRole("dialog");
  await expect(dialog).toBeVisible();
  expect(await dialog.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(
    true,
  );
  await audit(page);
  await button(page, "Approve").click();
  await expect(page.getByRole("status")).toHaveText("completed");
  await expect(dialog.getByText("Mail · Delivery simulated")).toHaveCount(1);
  await button(page, "Close").click();
  await expect(page.getByText(/No matching runs/)).toBeVisible();
  await status.selectOption("completed");
  await expect(table.getByRole("row")).toHaveCount(2);
});
