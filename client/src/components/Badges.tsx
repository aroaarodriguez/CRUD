import type { Priority } from "../types";

const labels: Record<Priority, string> = { LOW: "Low", MEDIUM: "Medium", HIGH: "High" };

export function PriorityBadge({ priority }: { priority: Priority }) {
  return (
    <span className={`badge badge-${priority.toLowerCase()}`}>{labels[priority]}</span>
  );
}
