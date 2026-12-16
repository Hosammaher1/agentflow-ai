import { Link } from "react-router-dom";
import { lazy, Suspense } from "react";
import {
  Activity,
  CheckCircle2,
  ShieldCheck,
  Bot,
  Play,
  ArrowRight,
} from "lucide-react";
import { metrics } from "../domain/model";
import { useDemo } from "../store/demo";
import { Mark } from "./Agents";
const ActivityChart = lazy(() => import("./ActivityChart"));
export function Overview() {
  const { data } = useDemo();
  const m = metrics(data, Date.now());
  return (
    <>
      <div className="row">
        <div>
          <h1>Overview</h1>
          <p>Monitor agent activity and review actions.</p>
        </div>
        <Link className="primary" to="/playground/marketing">
          <Play />
          Run an agent
        </Link>
      </div>
      <div className="stats">
        {(
          [
            ["Total runs", m.total, Activity, "/history"],
            [
              "Success rate",
              m.rate + "%",
              CheckCircle2,
              "/history?status=completed",
            ],
            ["Pending approvals", m.pending, ShieldCheck, "/approvals"],
            ["Enabled agents", m.enabled, Bot, "/agents"],
          ] as const
        ).map(([label, value, Icon, url]) => (
          <Link key={label} className="panel" to={url}>
            <div className="row">
              {label}
              <Icon />
            </div>
            <strong>{value}</strong>
          </Link>
        ))}
      </div>
      <div className="split">
        <section className="panel">
          <div className="row">
            <h2>Run activity</h2>
            <p>Last 7 days</p>
          </div>
          <div style={{ height: 210, marginTop: 24 }}>
            <Suspense fallback={<p>Loading activity…</p>}>
              <ActivityChart days={m.days} />
            </Suspense>
          </div>
          <span className="sr-only">
            {m.days.map((d) => d.day + " " + d.runs).join(", ")}
          </span>
        </section>
        <section className="panel stack">
          <h2>Agent activity</h2>
          {data.agents.slice(0, 3).map((a) => (
            <Link key={a.id} className="item" to={"/playground/" + a.id}>
              <Mark kind={a.kind} />
              {a.name}
              <small>
                {data.runs.filter((r) => r.agentId === a.id).length} runs
              </small>
            </Link>
          ))}
          <Link className="action" to="/approvals">
            <ShieldCheck />
            {m.pending
              ? m.pending + " awaiting review"
              : "No pending approvals"}
            <ArrowRight />
          </Link>
        </section>
      </div>
      <section className="panel">
        <div className="row">
          <h2>Recent runs</h2>
          <Link className="action" to="/history">
            View history <ArrowRight />
          </Link>
        </div>
        {data.runs.slice(0, 5).map((r) => (
          <Link className="item" key={r.id} to={"/history?run=" + r.id}>
            <Mark kind={data.agents.find((a) => a.id === r.agentId)!.kind} />
            <span className="truncate">{r.prompt}</span>
            <small className={"badge " + r.status}>
              {r.status.replace("_", " ")}
            </small>
          </Link>
        ))}
      </section>
    </>
  );
}
