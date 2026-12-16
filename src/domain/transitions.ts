export type Status =
  | "queued"
  | "running"
  | "awaiting_approval"
  | "completed"
  | "failed"
  | "cancelled"
  | "rejected";

const NEXT: Record<Status, readonly Status[]> = {
  queued: ["running"],
  running: ["completed", "failed", "awaiting_approval"],
  awaiting_approval: ["running", "rejected"],
  completed: [],
  failed: [],
  cancelled: [],
  rejected: [],
};

export function active(s: Status): boolean {
  return s === "queued" || s === "running" || s === "awaiting_approval";
}

export function allowed(from: Status, to: Status): boolean {
  return (to === "cancelled" && active(from)) || NEXT[from].includes(to);
}
