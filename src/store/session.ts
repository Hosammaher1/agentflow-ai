import { createStore } from "zustand/vanilla";
import {
  schema,
  type Data,
  type Run,
  type Step,
  type Agent,
} from "../domain/model";
import { active, allowed } from "../domain/transitions";
import { seed } from "../simulation/fixtures";
export const key = "agentflow.demo.v1";
export function record(
  run: Run,
  now: number,
  type: Step,
  label: string,
  status = run.status,
): Run {
  if (
    !active(run.status) ||
    (status !== run.status && !allowed(run.status, status))
  )
    return run;
  return {
    ...run,
    status,
    updatedAt: now,
    finishedAt: active(status) ? undefined : now,
    events: [
      ...run.events,
      { type, label, timestamp: now, id: run.id + "-" + run.events.length },
    ],
  };
}
export function session(
  storage: Pick<Storage, "getItem" | "setItem">,
  now: () => number,
) {
  let notice = "";
  let data: Data;
  try {
    const raw = storage.getItem(key);
    data = raw === null ? seed(now()) : schema.parse(JSON.parse(raw));
    // Old workspaces included numbered sample runs. Operator runs use UUIDs.
    const legacy = new Set(
      data.runs.filter((r) => /^sample-\d+$/.test(r.id)).map((r) => r.id),
    );
    data.runs = data.runs.filter((r) => !legacy.has(r.id));
    data.approvals = data.approvals.filter((a) => !legacy.has(a.runId));
    data.runs = data.runs.map((r) => {
      if (r.status !== "queued" && r.status !== "running") return r;
      const error = "Run interrupted by reload. Retry to start again.";
      const interrupted = { ...r, status: "running" as const };
      return {
        ...record(interrupted, now(), "failed", error, "failed"),
        error,
      };
    });
  } catch {
    notice =
      "Saved demo could not be loaded. Default agents restored with empty history.";
    data = seed(now());
  }
  const store = createStore(() => ({ data, notice }));
  function save(next: Data) {
    try {
      storage.setItem(key, JSON.stringify(next));
      store.setState({ data: next });
    } catch {
      store.setState({
        data: next,
        notice: "Storage unavailable. Changes last only in this tab.",
      });
    }
  }
  save(data);
  const read = () => store.getState().data;
  function edit(
    input: Pick<Agent, "name" | "description" | "kind">,
    id?: string,
  ) {
    const d = read();
    const fields = {
      ...input,
      name: input.name.trim(),
      description: input.description.trim(),
    };
    if (!fields.name || !fields.description)
      return "Enter a name and description.";
    if (
      d.agents.some(
        (a) =>
          a.id !== id && a.name.toLowerCase() === fields.name.toLowerCase(),
      )
    )
      return "Choose a unique name.";
    save({
      ...d,
      agents: id
        ? d.agents.map((a) =>
            a.id === id ? { ...a, ...fields, kind: a.kind } : a,
          )
        : [
            ...d.agents,
            {
              ...fields,
              id: crypto.randomUUID(),
              createdAt: now(),
              enabled: true,
            },
          ],
    });
  }
  function toggle(id: string) {
    const d = read();
    if (d.runs.some((r) => r.agentId === id && active(r.status)))
      return "Finish or cancel the active run first.";
    save({
      ...d,
      agents: d.agents.map((a) =>
        a.id === id ? { ...a, enabled: !a.enabled } : a,
      ),
    });
  }
  return { store, save, read, edit, toggle };
}
