const labels: Record<string, string> = {
  ready: "Ready",
  in_progress: "In progress",
  needs_attention: "Needs attention",
  not_started: "Not started",
  open: "Open",
  complete: "Complete",
  answered: "Answered",
  in_review: "In review",
  active: "Active",
  under_review: "Under review",
  inactive: "Inactive",
  mitigating: "Mitigating",
  mitigated: "Mitigated",
  healthy: "Healthy",
  attention: "Attention",
  paused: "Paused",
  high: "High",
  medium: "Medium",
  low: "Low",
  critical: "Critical",
};

export function StatusChip({
  status,
  subtle = false,
}: {
  status: string;
  subtle?: boolean;
}) {
  return (
    <span
      className={`status-chip status-${status}${subtle ? " status-subtle" : ""}`}
    >
      <span className="status-dot" />
      {labels[status] ?? status.replaceAll("_", " ")}
    </span>
  );
}
