"use client";

import type { Control, EvidenceTask } from "@/lib/domain";
import { formatDate } from "./OverviewView";
import { Icon } from "./Icon";
import { StatusChip } from "./StatusChip";

const owners = [
  "Jordan Ellis",
  "Avery Chen",
  "Sam Rivera",
  "Morgan Patel",
  "Casey Brooks",
  "Taylor Kim",
];

export function TaskPanel({
  task,
  control,
  busy,
  onClose,
  onAssign,
  onComplete,
  onAddMetadata,
}: {
  task: EvidenceTask;
  control?: Control;
  busy: boolean;
  onClose: () => void;
  onAssign: (owner: string) => void;
  onComplete: () => void;
  onAddMetadata: () => void;
}) {
  return (
    <div className="drawer-backdrop" onMouseDown={(event) => {
      if (event.target === event.currentTarget) onClose();
    }}>
      <aside aria-labelledby="task-drawer-title" aria-modal="true" className="task-drawer" role="dialog">
        <div className="drawer-topbar">
          <span className="drawer-breadcrumb"><Icon name="clipboard" size={15} />Evidence task</span>
          <button aria-label="Close task details" className="icon-button" onClick={onClose} type="button"><Icon name="close" /></button>
        </div>
        <div className="drawer-content">
          <div className="drawer-title-row">
            <span className={`task-check-static${task.status === "complete" ? " task-checked" : ""}`}>
              {task.status === "complete" ? <Icon name="check" size={14} /> : null}
            </span>
            <div>
              <span className="eyebrow">{task.priority} PRIORITY</span>
              <h2 id="task-drawer-title">{task.title}</h2>
            </div>
          </div>
          <div className="drawer-status-row"><StatusChip status={task.status} /><span><Icon name="clock" size={14} />Due {formatDate(task.dueDate)}</span></div>
          <p className="drawer-description">{task.description}</p>

          <div className="drawer-section">
            <span className="eyebrow">ASSIGNED TO</span>
            <div className="drawer-owner">
              <span className="avatar avatar-sage">{initials(task.owner)}</span>
              <select
                aria-label={`Assign owner for ${task.title}`}
                disabled={busy}
                onChange={(event) => onAssign(event.target.value)}
                value={task.owner}
              >
                {!owners.includes(task.owner) ? <option value={task.owner}>{task.owner}</option> : null}
                {owners.map((owner) => <option key={owner} value={owner}>{owner}</option>)}
              </select>
            </div>
          </div>

          <div className="drawer-section">
            <span className="eyebrow">LINKED CONTROL</span>
            <div className="linked-control">
              <span className="linked-control-icon"><Icon name="shield" size={16} /></span>
              <span><strong>{control?.key ?? "Unlinked control"}</strong><small>{control?.title ?? "No control attached"}</small></span>
              <Icon name="chevron" size={16} />
            </div>
          </div>

          <div className="drawer-section">
            <div className="drawer-section-heading">
              <div><span className="eyebrow">EVIDENCE REFERENCES</span><h3>Metadata records</h3></div>
              <span className="metadata-count">{task.attachments.length}</span>
            </div>
            <div className="metadata-banner"><Icon name="lock" size={14} /><span>Metadata only. No documents or files are uploaded or stored.</span></div>
            {task.attachments.length ? (
              <div className="metadata-list">
                {task.attachments.map((item, index) => (
                  <div className="metadata-item" key={`${item.name}-${index}`}>
                    <span className="metadata-icon"><Icon name="file" size={16} /></span>
                    <span className="metadata-copy"><strong>{item.name}</strong><small>{item.kind} · {item.source}</small></span>
                    <time>{formatDate(item.addedAt)}</time>
                  </div>
                ))}
              </div>
            ) : (
              <div className="metadata-empty"><Icon name="file" size={18} /><span>No metadata records yet.</span></div>
            )}
            <button className="button button-outline button-full" disabled={busy} onClick={onAddMetadata} type="button">
              <Icon name="plus" size={15} />Add evidence metadata
            </button>
          </div>

          <div className="drawer-bottom-note"><Icon name="spark" size={14} />This task is a fictional example in a local reference app.</div>
        </div>
        <div className="drawer-footer">
          <button className="button button-quiet" onClick={onClose} type="button">Close</button>
          <button
            className={task.status === "complete" ? "button button-soft" : "button button-dark"}
            disabled={busy}
            onClick={onComplete}
            type="button"
          >
            <Icon name={task.status === "complete" ? "clock" : "check"} size={15} />
            {task.status === "complete" ? "Reopen task" : "Mark complete"}
          </button>
        </div>
      </aside>
    </div>
  );
}

function initials(name: string) {
  return name
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}
