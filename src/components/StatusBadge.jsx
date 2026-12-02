import { CheckCircle2, Clock, Wrench, XCircle } from "lucide-react";

const STATUS_MAP = {
  Completed: { className: "status-completed", Icon: CheckCircle2 },
  "In Progress": { className: "status-in-progress", Icon: Wrench },
  Scheduled: { className: "status-scheduled", Icon: Clock },
  Cancelled: { className: "status-cancelled", Icon: XCircle },
};

export function StatusBadge({ status }) {
  const config = STATUS_MAP[status] || STATUS_MAP.Scheduled;
  const { Icon } = config;
  return (
    <span className={`status-badge ${config.className}`}>
      <Icon size={14} aria-hidden="true" />
      <span>{status}</span>
    </span>
  );
}
