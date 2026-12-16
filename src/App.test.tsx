import { test, expect, afterEach } from "vitest";
import { cleanup, within } from "@testing-library/react";
import { beforeAll } from "vitest";
// jsdom has no native modal or Escape handling. The browser spec checks those.
beforeAll(() => {
  globalThis.ResizeObserver ??= class {
    observe() {}
    unobserve() {}
    disconnect() {}
  };
  HTMLDialogElement.prototype.showModal ??= function () {
    this.open = true;
    this.querySelector("button")?.focus();
  };
  HTMLDialogElement.prototype.close ??= function () {
    this.open = false;
  };
});
test("drawer returns focus on cancel and closes after navigation", async () => {
  const user = userEvent.setup();
  render(
    <MemoryRouter>
      <App />
    </MemoryRouter>,
  );
  const menu = screen.getByRole("button", { name: "Open navigation" });
  await user.click(menu);
  fireEvent(
    screen.getByRole("dialog"),
    new Event("cancel", { cancelable: true }),
  );
  expect(document.activeElement).toBe(menu);
  await user.click(menu);
  await user.click(
    within(screen.getByRole("dialog")).getByRole("link", { name: "History" }),
  );
  expect(screen.queryByRole("dialog")).toBeNull();
  expect(await screen.findByRole("heading", { name: "History" })).toBeTruthy();
});
import userEvent from "@testing-library/user-event";
afterEach(cleanup);
import { vi } from "vitest";
import { act } from "@testing-library/react";
import { demo } from "./store/demo";
test("R01 custom pricing research keeps its demo findings in History", () => {
  vi.useFakeTimers();
  const prompt = "Compare prices for Notion and Asana";
  try {
    demo.reset();
    render(
      <MemoryRouter initialEntries={["/playground/research"]}>
        <App />
      </MemoryRouter>,
    );
    fireEvent.change(screen.getByLabelText("Task"), {
      target: { value: prompt },
    });
    fireEvent.click(screen.getByText("Run task"));
    act(() => vi.runAllTimers());
    expect(screen.getByText(/Checking sample prices/)).toBeTruthy();
    const result = screen.getByText(
      /Demo data · Pricing comparison/,
    ).textContent;
    expect(result).toContain(prompt);
    expect(result).toContain("setup fee");
    fireEvent.click(screen.getByRole("link", { name: "History" }));
    fireEvent.click(screen.getByRole("button", { name: prompt }));
    expect(
      within(screen.getByRole("dialog")).getByText(
        /Demo data · Pricing comparison/,
      ).textContent,
    ).toBe(result);
  } finally {
    cleanup();
    demo.reset();
    vi.useRealTimers();
  }
});
test("I03 I05 approval across routes and error recovery", () => {
  vi.useFakeTimers();
  try {
    demo.reset();
    render(
      <MemoryRouter initialEntries={["/playground/marketing"]}>
        <App />
      </MemoryRouter>,
    );
    fireEvent.click(screen.getByText(/Draft a campaign/));
    fireEvent.click(screen.getByText("Run task"));
    expect(screen.getByRole("status").textContent).toBe("queued");
    act(() => vi.runAllTimers());
    expect(screen.getByText("team@example.com")).toBeTruthy();
    fireEvent.click(screen.getByRole("link", { name: /Approvals/ }));
    fireEvent.click(screen.getByText("Approve"));
    act(() => vi.runAllTimers());
    expect(screen.getByText("approved")).toBeTruthy();
    fireEvent.click(screen.getByRole("link", { name: "History" }));
    fireEvent.click(screen.getByRole("button", { name: /Draft a campaign/ }));
    expect(screen.getByText("Mail · Delivery simulated")).toBeTruthy();
    fireEvent.click(screen.getByLabelText("Close"));
    fireEvent.click(screen.getByRole("link", { name: "Playground" }));
    fireEvent.click(
      screen.getByRole("button", { name: "Simulate a tool timeout" }),
    );
    fireEvent.click(screen.getByText("Run task"));
    act(() => vi.runAllTimers());
    expect(screen.getByRole("alert").textContent).toMatch(/timed out/);
    fireEvent.click(screen.getByText("Retry"));
    act(() => vi.runAllTimers());
    fireEvent.click(screen.getByText("Reject"));
    expect(screen.queryByText("Mail · Delivery simulated")).toBeNull();
    expect(screen.getByRole("status").textContent).toBe("rejected");
  } finally {
    cleanup();
    demo.reset();
    vi.useRealTimers();
  }
});
test("I04 filters records and opens timeline", async () => {
  vi.useFakeTimers();
  demo.reset();
  demo.start("research", "Simulate a tool timeout");
  demo.start("operations", "Review tickets");
  vi.runAllTimers();
  vi.useRealTimers();
  render(
    <MemoryRouter initialEntries={["/history"]}>
      <App />
    </MemoryRouter>,
  );
  fireEvent.change(screen.getByLabelText("Search runs"), {
    target: { value: "nothing xyz" },
  });
  fireEvent.click(screen.getByText(/Clear filters/));
  fireEvent.change(screen.getByLabelText("Run status"), {
    target: { value: "failed" },
  });
  expect(screen.queryByText("completed", { selector: "span" })).toBeNull();
  fireEvent.click(
    screen.getAllByRole("button", { name: "Simulate a tool timeout" })[0],
  );
  expect(
    within(screen.getByRole("dialog")).getByRole("alert").textContent,
  ).toMatch(/timed out/);
  cleanup();
  demo.reset();
});
test("I02 blank task validation and duplicate prevention", async () => {
  render(
    <MemoryRouter initialEntries={["/playground/research"]}>
      <App />
    </MemoryRouter>,
  );
  fireEvent.click(screen.getByText("Run task"));
  expect(screen.getByRole("alert").textContent).toMatch(/Enter/);
  fireEvent.click(
    screen.getByText("Compare onboarding trends across SaaS teams"),
  );
  fireEvent.click(screen.getByText("Run task"));
  expect(screen.getByText("Run in progress").hasAttribute("disabled")).toBe(
    true,
  );
  fireEvent.click(screen.getByText("Cancel run"));
  expect(screen.getByRole("status").textContent).toBe("cancelled");
});
test("I01 create, edit, search and disable", async () => {
  const u = userEvent.setup();
  render(
    <MemoryRouter initialEntries={["/agents"]}>
      <App />
    </MemoryRouter>,
  );
  await u.click(screen.getByText("Create agent"));
  await u.type(screen.getByLabelText("Name"), "Insights");
  await u.type(screen.getByLabelText("Description"), "Quarterly trends");
  await u.click(screen.getByText("Save agent"));
  await u.type(screen.getByLabelText("Search agents"), "Insights");
  await u.click(screen.getByText("Edit"));
  await u.type(screen.getByLabelText("Name"), " Team");
  await u.click(screen.getByText("Save agent"));
  const card = within(screen.getByText("Insights Team").closest("section")!);
  await u.click(card.getByText("Disable"));
  expect(card.queryByRole("link")).toBeNull();
  await u.selectOptions(screen.getByLabelText("Agent status"), "false");
  expect(screen.queryByText("Research Agent")).toBeNull();
});
test("keyboard navigation opens Agents", async () => {
  const user = userEvent.setup();
  render(
    <MemoryRouter>
      <App />
    </MemoryRouter>,
  );
  screen.getByRole("link", { name: "Agents" }).focus();
  await user.keyboard("{Enter}");
  expect(await screen.findByRole("heading", { name: "Agents" })).toBeTruthy();
  expect(
    screen.getByRole("link", { name: "Agents" }).getAttribute("aria-current"),
  ).toBe("page");
});
import { render, screen, fireEvent } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { App } from "./App";
test("unknown route has a working exit", async () => {
  render(
    <MemoryRouter initialEntries={["/missing"]}>
      <App />
    </MemoryRouter>,
  );
  fireEvent.click(screen.getByText("Return to overview"));
  expect(await screen.findByRole("heading", { name: "Overview" })).toBeTruthy();
});
