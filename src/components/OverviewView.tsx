"use client";

import { calculateFrameworkReadiness } from "@/lib/domain";
import type {
  AuditEvent,
  AuditorRequest,
  Control,
  EvidenceTask,
  Risk,
  WorkspaceSettings,
} from "@/lib/domain";
import type { ViewKey } from "./Sidebar";
import { Icon } from "./Icon";
import { StatusChip } from "./StatusChip";

function FrameworkCard({
  item,
  onClick,
}: {
  item: ReturnType<typeof calculateFrameworkReadiness>[number];
  onClick: () => void;
}) {
  const radius = 23;
  const circumference = 2 * Math.PI * radius;
  return (
    <button
      className={`framework-card framework-${item.tint}`}
      onClick={onClick}
      type="button"
    >
      <div className="framework-card-top">
        <span className="framework-mark">
          <Icon name="shield" size={17} />
        </span>
        <span className="framework-target">Target · {item.target}</span>
      </div>
      <div className="framework-main">
        <div className="framework-ring" aria-label={`${item.percent}% illustrative readiness`}>
          <svg viewBox="0 0 56 56">
            <circle className="ring-track" cx="28" cy="28" r={radius} />
            <circle
              className="ring-value"
              cx="28"
              cy="28"
              r={radius}
              strokeDasharray={circumference}
              strokeDashoffset={circumference * (1 - item.percent / 100)}
            />
          </svg>
          <span>{item.percent}%</span>
        </div>
        <div className="framework-copy">
          <strong>{item.name}</strong>
          <small>{item.description}</small>
        </div>
        <Icon name="chevron" size={17} className="framework-chevron" />
      </div>
      <div className="framework-card-foot">
        <span><b>{item.ready}</b> of {item.total} controls ready</span>
        {item.needsAttention > 0 ? (
          <span className="attention-count">{item.needsAttention} needs attention</span>
        ) : (
          <span className="framework-complete">On track</span>
        )}
      </div>
    </button>
  );
}

function Metric({
  label,
  value,
  detail,
  icon,
  tone,
}: {
  label: string;
  value: string | number;
  detail: string;
  icon: string;
  tone: string;
}) {
  return (
    <div className="metric-card">
      <div className={`metric-icon metric-${tone}`}><Icon name={icon} size={17} /></div>
      <div className="metric-label">{label}</div>
      <div className="metric-value">{value}</div>
      <div className="metric-detail">{detail}</div>
    </div>
  );
}

export function OverviewView({
  controls,
  tasks,
  requests,
  risks,
  events,
  settings,
  onNavigate,
  onSelectTask,
  onNewTask,
}: {
  controls: Control[];
  tasks: EvidenceTask[];
  requests: AuditorRequest[];
  risks: Risk[];
  events: AuditEvent[];
  settings: WorkspaceSettings | null;
  onNavigate: (view: ViewKey) => void;
  onSelectTask: (id: string) => void;
  onNewTask: () => void;
}) {
  const readiness = calculateFrameworkReadiness(
    controls,
    settings?.frameworkTargets,
  );
  const outstandingTasks = tasks.filter((task) => task.status !== "complete");
  const openRequests = requests.filter((request) => request.status !== "answered");
  const activeRisks = risks.filter((risk) => risk.status !== "mitigated");
  const readyCount = controls.filter((control) => control.status === "ready").length;
  const completion = controls.length
    ? Math.round((readyCount / controls.length) * 100)
    : 0;
  const firstName = settings?.companyName ?? "Northstar Labs";

  return (
    <div className="page-stack">
      <section className="welcome-panel">
        <div className="welcome-copy">
          <span className="eyebrow"><span className="eyebrow-dot" />YOUR SECURITY PROGRAM</span>
          <h1>A little more trust,<br /><em>every day.</em></h1>
          <p>
            A clear view of {firstName}&apos;s security work—what&apos;s ready,
            what&apos;s moving, and what needs a hand.
          </p>
          <div className="welcome-actions">
            <button className="button button-dark" onClick={onNewTask} type="button">
              <Icon name="plus" size={16} /> Add evidence task
            </button>
            <button className="button button-quiet" onClick={() => onNavigate("trust")} type="button">
              View trust center <Icon name="arrow" size={15} />
            </button>
          </div>
        </div>
        <div className="welcome-art" aria-hidden="true">
          <div className="orbit orbit-one" />
          <div className="orbit orbit-two" />
          <div className="orbit orbit-three" />
          <div className="trust-seal"><Icon name="shield" size={34} /></div>
          <span className="orbit-star star-one">✳</span>
          <span className="orbit-star star-two">✦</span>
          <span className="orbit-dot dot-one" />
          <span className="orbit-dot dot-two" />
          <span className="orbit-dot dot-three" />
        </div>
        <div className="welcome-foot">
          <span className="demo-label"><Icon name="spark" size={14} />Illustrative demo data</span>
          <span>Framework statuses are not certifications or compliance claims.</span>
        </div>
      </section>

      <section className="section-block">
        <div className="section-heading">
          <div>
            <span className="eyebrow">FRAMEWORKS</span>
            <h2>Readiness at a glance</h2>
          </div>
          <button className="text-button" onClick={() => onNavigate("controls")} type="button">
            Browse control library <Icon name="arrow" size={15} />
          </button>
        </div>
        <div className="framework-grid">
          {readiness.map((item) => (
            <FrameworkCard
              item={item}
              key={item.key}
              onClick={() => onNavigate("controls")}
            />
          ))}
        </div>
      </section>

      <section className="metric-grid">
        <Metric
          label="Controls ready"
          value={`${readyCount} / ${controls.length}`}
          detail={`${completion}% illustrative readiness`}
          icon="check"
          tone="green"
        />
        <Metric
          label="Evidence tasks"
          value={outstandingTasks.length}
          detail={outstandingTasks.length ? "A few items need an owner" : "Queue is clear"}
          icon="clipboard"
          tone="blue"
        />
        <Metric
          label="Auditor requests"
          value={openRequests.length}
          detail={openRequests.length ? "Open or in review" : "No open requests"}
          icon="file"
          tone="lavender"
        />
        <Metric
          label="Active risks"
          value={activeRisks.length}
          detail="Illustrative risk register"
          icon="activity"
          tone="amber"
        />
      </section>

      <div className="dashboard-columns">
        <section className="surface-card work-card">
          <div className="card-heading">
            <div>
              <span className="eyebrow">NEXT UP</span>
              <h2>Evidence queue</h2>
            </div>
            <button className="icon-link" onClick={() => onNavigate("tasks")} type="button">
              View all <Icon name="arrow" size={14} />
            </button>
          </div>
          {outstandingTasks.length ? (
            <div className="compact-task-list">
              {outstandingTasks.slice(0, 4).map((task) => (
                <button
                  className="compact-task"
                  key={task.id}
                  onClick={() => onSelectTask(task.id)}
                  type="button"
                >
                  <span className="task-priority-dot" data-priority={task.priority} />
                  <span className="compact-task-copy">
                    <strong>{task.title}</strong>
                    <small>{task.owner} <span>·</span> Due {formatDate(task.dueDate)}</small>
                  </span>
                  <StatusChip status={task.status} />
                  <Icon name="chevron" size={16} className="row-chevron" />
                </button>
              ))}
            </div>
          ) : (
            <EmptyState
              icon="check"
              title="Your queue is clear"
              detail="New evidence tasks will show up here."
              action={<button className="text-button" onClick={onNewTask} type="button">Create a task</button>}
            />
          )}
        </section>

        <section className="surface-card activity-card">
          <div className="card-heading">
            <div>
              <span className="eyebrow">RECENT ACTIVITY</span>
              <h2>Audit timeline</h2>
            </div>
            <button className="icon-link" onClick={() => onNavigate("activity")} type="button">
              All activity <Icon name="arrow" size={14} />
            </button>
          </div>
          {events.length ? (
            <div className="mini-timeline">
              {events.slice(0, 4).map((event) => (
                <div className="mini-event" key={event.id}>
                  <span className={`event-marker marker-${event.category}`}><Icon name={eventIcon(event.category)} size={13} /></span>
                  <div className="mini-event-copy">
                    <strong>{event.actor} <span>{event.action}</span></strong>
                    <p>{event.subject}</p>
                    <time>{formatRelative(event.timestamp)}</time>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <EmptyState icon="clock" title="No activity yet" detail="Workspace updates will appear here." />
          )}
        </section>
      </div>
    </div>
  );
}

export function EmptyState({
  icon,
  title,
  detail,
  action,
}: {
  icon: string;
  title: string;
  detail: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="empty-state">
      <span className="empty-icon"><Icon name={icon} size={20} /></span>
      <strong>{title}</strong>
      <p>{detail}</p>
      {action}
    </div>
  );
}

export function formatDate(value: string) {
  if (!value) return "No date";
  const date = new Date(`${value.slice(0, 10)}T12:00:00`);
  return new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric" }).format(date);
}

export function formatRelative(value: string) {
  const date = new Date(value).getTime();
  const hours = Math.max(0, Math.floor((Date.now() - date) / 3_600_000));
  if (hours < 1) return "Just now";
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  return `${days}d ago`;
}

export function eventIcon(category: string) {
  const map: Record<string, string> = {
    control: "check",
    task: "clipboard",
    request: "file",
    vendor: "cube",
    risk: "activity",
    integration: "plug",
    settings: "shield",
  };
  return map[category] ?? "clock";
}
