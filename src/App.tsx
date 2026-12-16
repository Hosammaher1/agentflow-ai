import { Routes, Route, Link } from "react-router-dom";
import { Shell } from "./components/Shell";
import { Playground } from "./features/Playground";
import { Agents } from "./features/Agents";
import { Overview } from "./features/Overview";
import { useDemo, demo } from "./store/demo";
import { Approvals, History } from "./features/Records";
export function App() {
  const { notice, data } = useDemo();
  return (
    <Shell
      footer={
        <button
          onClick={() => {
            if (
              window.confirm(
                "Restore the three default agents and clear all local runs and approvals?",
              )
            ) {
              demo.reset();
              window.location.assign("/");
            }
          }}
        >
          Reset demo
        </button>
      }
      count={data.approvals.filter((a) => a.status === "pending").length}
    >
      {notice && <p role="alert">{notice}</p>}
      <Routes>
        <Route path="/" element={<Overview />} />
        <Route path="/agents" element={<Agents />} />
        <Route path="/playground/:agentId" element={<Playground />} />
        <Route path="/approvals" element={<Approvals />} />
        <Route path="/history" element={<History />} />
        <Route
          path="*"
          element={
            <>
              <h1>404 · Page not found</h1>
              <Link to="/">Return to overview</Link>
            </>
          }
        />
      </Routes>
    </Shell>
  );
}
