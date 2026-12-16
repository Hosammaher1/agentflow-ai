import { Activity, Clock, History } from "lucide-react";
import { Link } from "react-router-dom";

const copy = {
  activity: {
    icon: Activity,
    title: "No activity in the last 7 days",
    description: "Start a simulation to see daily run counts here.",
  },
  recent: {
    icon: Clock,
    title: "No recent runs yet",
    description: "Your latest tasks and their outcomes will appear here.",
  },
  history: {
    icon: History,
    title: "No runs yet",
    description:
      "Choose an agent and run your first task to see its timeline here.",
  },
};
export function EmptyState({ view }: { view: keyof typeof copy }) {
  const { icon: Icon, title, description } = copy[view];
  return (
    <div className="flex flex-col items-center justify-center gap-3 px-4 py-10 text-center">
      <Icon className="text-violet-300" aria-hidden="true" />
      <strong>{title}</strong>
      <p className="max-w-sm">{description}</p>
      {view === "history" && (
        <Link className="primary" to="/agents">
          Choose an agent
        </Link>
      )}
    </div>
  );
}
