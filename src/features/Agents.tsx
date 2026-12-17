import { useState } from "react";
import { Link } from "react-router-dom";
import {
  Plus,
  ArrowUpRight,
  ScanSearch,
  Megaphone,
  Layers,
} from "lucide-react";
import { kinds, type Agent } from "../domain/model";
import { active } from "../domain/transitions";
import { demo, useDemo } from "../store/demo";
import { Modal } from "../components/Shell";
export function Mark({ kind }: { kind: Agent["kind"] }) {
  const Icon = {
    research: ScanSearch,
    marketing: Megaphone,
    operations: Layers,
  }[kind];
  return (
    <i className={kind}>
      <Icon />
    </i>
  );
}
export function Agents() {
  const {
    data: { agents, runs },
  } = useDemo();
  const [q, search] = useState(""),
    [filter, set] = useState(""),
    [editing, edit] = useState<Agent | null>(),
    [error, warn] = useState("");
  const shown = agents.filter(
    (a) =>
      (a.name + " " + a.description)
        .toLowerCase()
        .includes(q.trim().toLowerCase()) &&
      (!filter || String(a.enabled) === filter),
  );
  return (
    <>
      <div className="row">
        <h1>Agents</h1>
        <button
          className="primary"
          onClick={() => {
            edit(null);
            warn("");
          }}
        >
          <Plus />
          Create agent
        </button>
      </div>
      <div className="tools">
        <input
          aria-label="Search agents"
          placeholder="Search agents"
          value={q}
          onChange={(e) => search(e.target.value)}
        />
        <select
          aria-label="Agent status"
          value={filter}
          onChange={(e) => set(e.target.value)}
        >
          <option value="">All statuses</option>
          <option value="true">Enabled</option>
          <option value="false">Disabled</option>
        </select>
      </div>
      <div className="cards">
        {shown.map((a) => {
          const history = runs.filter((r) => r.agentId === a.id);
          const busy = history.some((r) => active(r.status));
          return (
            <section key={a.id} className="panel stack">
              <div className="row">
                <Mark kind={a.kind} />
                <span className={a.enabled ? "completed badge" : "badge"}>
                  {a.enabled ? "Enabled" : "Disabled"}
                </span>
              </div>
              <h2>{a.name}</h2>
              <p className="grow">{a.description}</p>
              <p>
                {history.length} {history.length === 1 ? "run" : "runs"} ·{" "}
                {a.kind}
              </p>
              <div className="row">
                <button
                  onClick={() => {
                    edit(a);
                    warn("");
                  }}
                >
                  Edit
                </button>
                <button disabled={busy} onClick={() => demo.toggle(a.id)}>
                  {a.enabled ? "Disable" : "Enable"}
                </button>
              </div>
              {busy && <p>Finish or cancel the active run before disabling.</p>}
              {a.enabled ? (
                <Link className="action" to={"/playground/" + a.id}>
                  Launch playground <ArrowUpRight />
                </Link>
              ) : (
                <p>Enable to launch.</p>
              )}
            </section>
          );
        })}
      </div>
      {!shown.length && (
        <button
          onClick={() => {
            search("");
            set("");
          }}
        >
          No agents found · Clear filters
        </button>
      )}
      {editing !== undefined && (
        <Modal
          title={editing ? "Edit agent" : "Create agent"}
          close={() => edit(undefined)}
        >
          <form
            className="stack"
            onSubmit={(e) => {
              e.preventDefault();
              const form = new FormData(e.currentTarget);
              const kind =
                kinds.find((k) => k === form.get("kind")) ?? "research";
              const msg = demo.edit(
                {
                  name: String(form.get("name")),
                  description: String(form.get("description")),
                  kind,
                },
                editing?.id,
              );
              if (msg) warn(msg);
              else {
                edit(undefined);
                search("");
                set("");
              }
            }}
          >
            <label>
              Name
              <input
                name="name"
                required
                maxLength={48}
                defaultValue={editing?.name}
              />
            </label>
            <label>
              Description
              <textarea
                name="description"
                required
                maxLength={240}
                defaultValue={editing?.description}
              />
            </label>
            {!editing && (
              <label>
                Behavior
                <select name="kind">
                  {kinds.map((k) => (
                    <option key={k}>{k}</option>
                  ))}
                </select>
              </label>
            )}
            {error && <p role="alert">{error}</p>}
            <button className="primary">Save agent</button>
          </form>
        </Modal>
      )}
    </>
  );
}
