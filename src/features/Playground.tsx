import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { Check, Play, Terminal, ShieldCheck, Clock3 } from "lucide-react";
import type { Approval, Run } from "../domain/model";
import { active } from "../domain/transitions";
import { failure, tasks } from "../simulation/fixtures";
import { demo, useDemo } from "../store/demo";
export function Decision({ a }: { a: Approval }) {
  return (
    <section className="review stack">
      <div className="row">
        <h2>{a.actionLabel}</h2>
        <span className={"badge " + a.status}>{a.status}</span>
      </div>
      <p>Simulated email · No external delivery</p>
      <dl>
        <dt>Recipient</dt>
        <dd>{a.payload.recipient}</dd>
        <dt>Subject</dt>
        <dd>{a.payload.subject}</dd>
        <dt>Message</dt>
        <dd>{a.payload.body}</dd>
      </dl>
      {a.status === "pending" && (
        <div className="tools">
          <button
            className="primary"
            onClick={() => demo.resolve(a.runId, "approved")}
          >
            <ShieldCheck />
            Approve
          </button>
          <button onClick={() => demo.resolve(a.runId, "rejected")}>
            Reject
          </button>
        </div>
      )}
    </section>
  );
}
export function Timeline({ run }: { run: Run }) {
  const a = useDemo().data.approvals.find((a) => a.runId === run.id);
  return (
    <div className="stack">
      <div className="row">
        <h2>Execution timeline</h2>
        <span role="status" className={"badge " + run.status}>
          {run.status.replace("_", " ")}
        </span>
      </div>
      <ol className="events">
        {run.events.map((e) => (
          <li key={e.id}>
            {e.type.startsWith("tool") ? (
              <Terminal />
            ) : e.type === "approval_requested" ? (
              <ShieldCheck />
            ) : e.type === "completed" ? (
              <Check />
            ) : (
              <Clock3 />
            )}
            <span>{e.label}</span>
            <time>{new Date(e.timestamp).toLocaleTimeString("en-GB")}</time>
          </li>
        ))}
      </ol>
      {a && <Decision a={a} />}
      {run.result && (
        <section className="review">
          <h2>Result · Demo fixture</h2>
          <div className="whitespace-pre-line">{run.result}</div>
        </section>
      )}
      {run.error && <p role="alert">{run.error}</p>}
    </div>
  );
}
export function Playground() {
  const { agentId } = useParams();
  const { data } = useDemo();
  const navigate = useNavigate();
  const agent = data.agents.find((a) => a.id === agentId);
  if (!agent)
    return <Link to="/agents">Agent unavailable · Return to agents</Link>;
  return (
    <>
      <div className="row">
        <h1>Playground</h1>
        <select
          aria-label="Select agent"
          value={agent.id}
          onChange={(e) => navigate("/playground/" + e.target.value)}
        >
          {data.agents.map((a) => (
            <option value={a.id} key={a.id}>
              {a.name}
            </option>
          ))}
        </select>
      </div>
      <Composer key={agent.id} id={agent.id} />
    </>
  );
}
function Composer({ id }: { id: string }) {
  const { data } = useDemo();
  const agent = data.agents.find((a) => a.id === id)!;
  const run = data.runs.find(
    (r) => r.agentId === id && !r.id.startsWith("sample-"),
  );
  const busy = run && active(run.status);
  const [prompt, set] = useState(""),
    [error, warn] = useState("");
  return (
    <div className="duo">
      <form
        className="panel stack"
        onSubmit={(e) => {
          e.preventDefault();
          warn(demo.start(id, prompt) ?? "");
        }}
      >
        <h2>{agent.name}</h2>
        <p>{agent.description}</p>
        <label>
          Task
          <textarea
            rows={5}
            maxLength={1000}
            disabled={!agent.enabled || busy}
            value={prompt}
            placeholder="Describe a task for this agent…"
            onChange={(e) => {
              set(e.target.value);
              warn("");
            }}
          />
        </label>
        {error && <p role="alert">{error}</p>}
        {!agent.enabled ? (
          <Link className="action" to="/agents">
            Disabled · Enable in Agents
          </Link>
        ) : (
          <>
            <button className="primary" disabled={busy}>
              <Play />
              {busy ? "Run in progress" : "Run task"}
            </button>
            <p>Suggested tasks</p>
            {[tasks[agent.kind], failure].map((t) => (
              <button
                type="button"
                disabled={busy}
                key={t}
                onClick={() => {
                  set(t);
                  warn("");
                }}
              >
                {t}
              </button>
            ))}
          </>
        )}
        <small>
          Demo mode uses sample data. Tasks are saved in this browser.
        </small>
      </form>
      <section className="panel stack">
        {run ? (
          <>
            <p>{run.prompt}</p>
            <Timeline run={run} />
            {busy && (
              <button onClick={() => demo.resolve(run.id, "cancelled")}>
                Cancel run
              </button>
            )}
            {run.status === "failed" && agent.enabled && (
              <button
                onClick={() => warn(demo.start(id, run.prompt, run.id) ?? "")}
              >
                Retry
              </button>
            )}
          </>
        ) : (
          <>
            <Terminal />
            <h2>Ready for a task</h2>
            <p>
              Choose a suggestion or enter your own task. Tool activity and any
              approval requests will appear here.
            </p>
          </>
        )}
      </section>
    </div>
  );
}
