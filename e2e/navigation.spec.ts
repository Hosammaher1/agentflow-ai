import { test, expect } from "@playwright/test";
test("E07 deep links and recovery", async ({ page }) => {
  for (const [path, label] of Object.entries({
    "/": "Overview",
    "/agents": "Agents",
    "/playground/marketing": "Playground",
    "/approvals": "Approvals",
    "/history": "History",
  })) {
    await page.goto(path);
    await page.reload();
    await expect(
      page.getByRole("heading", { name: label, exact: true }),
    ).toBeVisible();
  }
  await page.goto("/typo");
  await page.getByRole("link", { name: "Return to overview" }).click();
  await expect(page.getByRole("heading", { name: "Overview" })).toBeVisible();
});
for (const width of [390, 768])
  test("E08 drawer at " + width, async ({ page }) => {
    await page.setViewportSize({ width, height: 844 });
    await page.goto("/");
    const menu = page.getByRole("button", { name: "Open navigation" });
    await menu.click();
    const drawer = page.getByRole("dialog", { name: "Navigation" });
    await expect(drawer).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(menu).toBeFocused();
    await menu.click();
    await drawer.getByRole("link", { name: "Agents" }).click();
    await expect(drawer).toBeHidden();
    await expect(page).toHaveURL(/\/agents$/);
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBeLessThanOrEqual(width);
  });
