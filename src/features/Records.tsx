import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { statuses } from "../domain/model";
import { useDemo } from "../store/demo";
import { Modal } from "../components/Shell";
import { EmptyState } from "../components/EmptyState";
import { Decision, Timeline } from "./Playground";
export function Approvals() {
  const { data } = useDemo();
  const marketing = data.agents.find(
    (a) => a.enabled && a.kind === "marketing",
  );
  return (
    <>
      <h1>Approvals</h1>
      {["Pending", "Resolved"].map((title) => {
        const items = data.approvals.filter(
          (a) => (a.status === "pending") === (title === "Pending"),
        );
        return (
          <section className="panel stack" key={title}>
            <h2>
              {title} · {items.length}
            </h2>
            {items.map((a) => {
              const r = data.runs.find((r) => r.id === a.runId)!;
              return (
                <div key={a.id} className="stack">
                  <Link className="action" to={"/history?run=" + r.id}>
                    {data.agents.find((agent) => agent.id === r.agentId)?.name}{" "}
                    · {r.prompt} ↗
                  </Link>
                  <Decision a={a} />
                </div>
              );
            })}
            {!items.length &&
              (title === "Pending" ? (
                <Link
                  className="action"
                  to={marketing ? "/playground/" + marketing.id : "/agents"}
                >
                  No pending requests ·{" "}
                  {marketing
                    ? "Open " + marketing.name
                    : "Enable a marketing agent"}
                </Link>
              ) : (
                <p>Decisions will appear here.</p>
              ))}
          </section>
        );
      })}
    </>
  );
}
export function History() {
  const { data } = useDemo();
  const [params, update] = useSearchParams();
  const [q, search] = useState(""),
    [agent, select] = useState("");
  const status = statuses.find((s) => s === params.get("status"));
  function change(key: string, value: string) {
    const p = new URLSearchParams(params);
    if (value) p.set(key, value);
    else p.delete(key);
    update(p, { replace: true });
  }
  const selected = data.runs.find((r) => r.id === params.get("run"));
  if (!data.runs.length)
    return (
      <>
        <h1>History</h1>
        <section className="panel">
          <EmptyState view="history" />
        </section>
      </>
    );
  const name = (id: string) => data.agents.find((a) => a.id === id)!.name;
  const shown = data.runs.filter(
    (r) =>
      (!status || r.status === status) &&
      (!agent || r.agentId === agent) &&
      (r.prompt + " " + name(r.agentId))
        .toLowerCase()
        .includes(q.trim().toLowerCase()),
  );
  return (
    <>
      <h1>History</h1>
      <div className="tools">
        <input
          aria-label="Search runs"
          placeholder="Search tasks or agents"
          value={q}
          onChange={(e) => search(e.target.value)}
        />
        <select
          aria-label="Run status"
          value={status ?? ""}
          onChange={(e) => change("status", e.target.value)}
        >
          <option value="">All statuses</option>
          {statuses.map((s) => (
            <option key={s} value={s}>
              {s.replace("_", " ")}
            </option>
          ))}
        </select>
        <select
          aria-label="Filter agent"
          value={agent}
          onChange={(e) => select(e.target.value)}
        >
          <option value="">All agents</option>
          {data.agents.map((a) => (
            <option key={a.id} value={a.id}>
              {a.name}
            </option>
          ))}
        </select>
      </div>
      {shown.length ? (
        <div
          className="panel overflow-x-auto"
          role="region"
          aria-label="Run records"
          tabIndex={0}
        >
          <table>
            <thead>
              <tr>
                {["Task", "Agent", "Status", "Started", "Duration"].map((h) => (
                  <th key={h}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {shown.map((r) => (
                <tr key={r.id}>
                  <td data-label="Task">
                    <button onClick={() => change("run", r.id)}>
                      {r.prompt}
                    </button>
                  </td>
                  <td data-label="Agent">{name(r.agentId)}</td>
                  <td data-label="Status">
                    <span className={"badge " + r.status}>
                      {r.status.replace("_", " ")}
                    </span>
                  </td>
                  <td data-label="Started">
                    {new Date(r.createdAt).toLocaleString()}
                  </td>
                  <td data-label="Duration">
                    {r.finishedAt
                      ? ((r.finishedAt - r.createdAt) / 1000).toFixed(1) + "s"
                      : "In progress"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <button
          onClick={() => {
            search("");
            select("");
            update({});
          }}
        >
          No matching runs · Clear filters
        </button>
      )}
      {selected && (
        <Modal side="right" title="Run details" close={() => change("run", "")}>
          <h2>{selected.prompt}</h2>
          <p>
            {name(selected.agentId)} ·{" "}
            {new Date(selected.createdAt).toLocaleString()}
          </p>
          <Timeline run={selected} />
          {selected.retryOf && (
            <button onClick={() => change("run", selected.retryOf ?? "")}>
              View original run
            </button>
          )}
        </Modal>
      )}
    </>
  );
}
