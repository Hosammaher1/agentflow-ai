import { test, expect } from "vitest";
import { session, key } from "./session";
test("U11 invalid storage recovers and agent edits persist", () => {
  localStorage.setItem(key, '{"version":2}');
  const x = session(localStorage, Date.now);
  expect(x.store.getState().notice).toContain("restored");
  x.toggle("marketing");
  expect(
    session(localStorage, Date.now)
      .read()
      .agents.find((a) => a.id === "marketing")?.enabled,
  ).toBe(false);
});
