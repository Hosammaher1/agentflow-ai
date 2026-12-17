import { test, expect, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
async function launch(page: Page, kind = "marketing", failure = false) {
  await page.goto("/playground/" + kind);
  await page
    .getByRole("button", {
      name: failure
        ? /Simulate a tool/
        : kind === "marketing"
          ? /Draft a campaign/
          : /Compare onboarding/,
    })
    .click();
  await page.getByRole("button", { name: "Run task" }).click();
}
test("E01 E05 reload, approve once and inspect history and metrics", async ({
  page,
}) => {
  await launch(page);
  await expect(page.getByText("team@example.com")).toBeVisible();
  await page.reload();
  await expect(page.getByRole("button", { name: "Approve" })).toBeVisible();
  await page.getByRole("link", { name: /Approvals/ }).click();
  await page.getByRole("button", { name: "Approve" }).click();
  await page.getByRole("link", { name: "History" }).click();
  await page.getByRole("button", { name: /Draft a campaign/ }).click();
  await expect(page.getByText("Mail · Delivery simulated")).toHaveCount(1);
  await expect(page.getByText(/Campaign email sent/)).toBeVisible();
  await page.keyboard.press("Escape");
  await page.getByRole("link", { name: "Overview" }).click();
  await expect(
    page.getByRole("link", { name: /Total runs/ }).locator("strong"),
  ).toHaveText("1");
});
test("E02 reject without execution", async ({ page }) => {
  await launch(page);
  await page.getByRole("button", { name: "Reject" }).click();
  await expect(page.getByRole("status")).toHaveText("rejected");
  await expect(page.getByText(/Mail ·/)).toHaveCount(0);
});
test("E03 E08 mobile approval and research", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await launch(page);
  await page.getByRole("button", { name: "Approve" }).click();
  await expect(page.getByRole("status")).toHaveText("completed");
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth),
  ).toBeLessThanOrEqual(390);
  await launch(page, "research");
  await expect(page.getByRole("status")).toHaveText("completed");
  await expect(page.getByText("Approve")).toHaveCount(0);
});
test("E04 retry keeps original", async ({ page }) => {
  await launch(page, "research", true);
  await page.getByRole("button", { name: "Retry", exact: true }).click();
  await expect(page.getByRole("status")).toHaveText("completed");
  await page.goto("/history");
  await expect(page.getByRole("row").nth(1)).toContainText("completed");
  await expect(page.getByRole("row").nth(2)).toContainText("failed");
});
test("E06 cancel and advance beyond completion", async ({ page }) => {
  await page.clock.install();
  await launch(page, "research");
  await page.getByText("Cancel run").click();
  await page.clock.runFor(10000);
  await expect(page.getByRole("status")).toHaveText("cancelled");
  await page.goto("/history");
  await expect(page.getByRole("row").nth(1)).toContainText("cancelled");
});
test("M01 M03 M04 portfolio evidence", async ({ page, baseURL }) => {
  test.setTimeout(120000);
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (msg) => {
    if (msg.type() === "error") errors.push(msg.text());
  });
  page.on("request", (r) => {
    if (new URL(r.url()).origin !== new URL(baseURL!).origin)
      errors.push(r.url());
  });
  for (const width of [1440, 768, 390]) {
    await page.setViewportSize({ width, height: 960 });
    await page.goto("/");
    await page.evaluate(() => localStorage.removeItem("agentflow.demo.v1"));
    await page.reload();
    await expect(
      page.getByText("No activity in the last 7 days"),
    ).toBeVisible();
    await expect(page.getByText("No recent runs yet")).toBeVisible();
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBeLessThanOrEqual(width);
    await expect(
      page.getByRole("link", { name: /Total runs/ }).locator("strong"),
    ).toHaveText("0");
    await page.screenshot({
      path: "docs/evidence/first-launch-" + width + ".png",
      fullPage: true,
    });
    await launch(page, "research");
    await expect(page.getByRole("status")).toHaveText("completed");
    await page.goto("/");
    for (const route of [
      "overview",
      "agents",
      "history",
      "playground",
      "approvals",
    ]) {
      if (route === "overview") {
        await expect(page.locator(".recharts-area-curve")).toBeVisible();
      }
      if (route === "agents" || route === "history") {
        await page.goto("/" + route);
      }
      if (route === "playground") {
        await launch(page);
        await expect(page.getByText("team@example.com")).toBeVisible();
        await expect(page.locator(".events time").first()).toHaveCSS(
          "white-space",
          "nowrap",
        );
      }
      if (route === "history") {
        const region = page.getByRole("region", { name: "Run records" });
        await expect(region.getByRole("cell")).toHaveCount(5);
        expect(
          await region.evaluate((el) => el.scrollWidth <= el.clientWidth),
        ).toBe(true);
      }
      if (route === "approvals") await page.goto("/approvals");
      await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth),
      ).toBeLessThanOrEqual(width);
      await page.screenshot({
        path: "docs/evidence/" + route + "-" + width + ".png",
        fullPage: true,
      });
      const audit = await new AxeBuilder({ page })
        .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
        .analyze();
      expect(audit.violations).toEqual([]);
      if (route === "agents" || route === "history") {
        const trigger =
          route === "agents"
            ? page.getByRole("button", { name: "Create agent", exact: true })
            : page.getByRole("table").getByRole("button").first();
        await trigger.focus();
        await page.keyboard.press("Enter");
        const dialog = page.getByRole("dialog");
        await expect(dialog).toBeVisible();
        await expect(
          dialog.getByRole("button", { name: "Close" }),
        ).toBeFocused();
        await page.keyboard.press("Escape");
        await expect(dialog).toBeHidden();
        await expect(trigger).toBeFocused();
      }
    }
    await page.getByRole("button", { name: "Reject" }).click();
  }
  expect(errors).toEqual([]);
});
