"use client";

import { useMemo, useState } from "react";
import type { Control, EvidenceTask, TaskStatus } from "@/lib/domain";
import { TASK_STATUSES } from "@/lib/domain";
import { EmptyState, formatDate } from "./OverviewView";
import { Icon } from "./Icon";
import { StatusChip } from "./StatusChip";

export function TasksView({
  tasks,
  controls,
  search,
  busy,
  onOpenTask,
  onNewTask,
  onUpdateTask,
}: {
  tasks: EvidenceTask[];
  controls: Control[];
  search: string;
  busy: boolean;
  onOpenTask: (id: string) => void;
  onNewTask: () => void;
  onUpdateTask: (id: string, patch: Partial<EvidenceTask>) => void;
}) {
  const [statusFilter, setStatusFilter] = useState("all");
  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();
    return tasks.filter((task) => {
      const matchesStatus = statusFilter === "all" || task.status === statusFilter;
      const control = controls.find((item) => item.id === task.controlId);
      const matchesSearch =
        !query ||
        `${task.title} ${task.description} ${task.owner} ${control?.key ?? ""} ${control?.title ?? ""}`
          .toLowerCase()
          .includes(query);
      return matchesStatus && matchesSearch;
    });
  }, [controls, search, statusFilter, tasks]);

  const openCount = tasks.filter((task) => task.status !== "complete").length;

  return (
    <div className="page-stack">
      <div className="inline-notice">
        <span className="notice-icon"><Icon name="lock" size={15} /></span>
        <span><strong>Metadata only.</strong> This workspace does not accept or store evidence files. Record a title, type, and source only.</span>
      </div>
      <section className="surface-card table-card">
        <div className="table-toolbar">
          <div className="table-summary">
            <strong>{openCount} tasks to work on</strong>
            <span>{tasks.length} total across the evidence queue</span>
          </div>
          <div className="toolbar-actions">
            <label className="filter-select">
              <Icon name="filter" size={15} />
              <select
                aria-label="Filter evidence tasks by status"
                onChange={(event) => setStatusFilter(event.target.value)}
                value={statusFilter}
              >
                <option value="all">All tasks</option>
                {TASK_STATUSES.map((status) => (
                  <option key={status} value={status}>{status.replaceAll("_", " ")}</option>
                ))}
              </select>
            </label>
            <button className="button button-dark button-small" onClick={onNewTask} type="button">
              <Icon name="plus" size={15} /> New task
            </button>
          </div>
        </div>
        {filtered.length ? (
          <div className="task-table-list">
            {filtered.map((task) => {
              const control = controls.find((item) => item.id === task.controlId);
              return (
                <article className="task-list-row" key={task.id}>
                  <button
                    className={`task-check-button${task.status === "complete" ? " task-checked" : ""}`}
                    aria-label={task.status === "complete" ? `Reopen ${task.title}` : `Complete ${task.title}`}
                    disabled={busy}
                    onClick={() =>
                      onUpdateTask(task.id, {
                        status: task.status === "complete" ? "open" : "complete",
                      })
                    }
                    type="button"
                  >
                    {task.status === "complete" ? <Icon name="check" size={14} /> : null}
                  </button>
                  <button className="task-list-main" onClick={() => onOpenTask(task.id)} type="button">
                    <span className="task-title">{task.title}</span>
                    <span className="task-description">{task.description}</span>
                    <span className="task-control-ref">
                      <Icon name="shield" size={13} />
                      {control ? `${control.key} · ${control.title}` : "No linked control"}
                    </span>
                  </button>
                  <div className="task-list-owner">
                    <span className="avatar avatar-mini">{initials(task.owner)}</span>
                    <span>{task.owner}</span>
                  </div>
                  <div className="task-list-due">
                    <span className={`task-priority-dot`} data-priority={task.priority} />
                    <span>{formatDate(task.dueDate)}</span>
                  </div>
                  <div className="task-list-status"><StatusChip status={task.status} /></div>
                  <button
                    aria-label={`Open ${task.title}`}
                    className="icon-button row-open-button"
                    onClick={() => onOpenTask(task.id)}
                    type="button"
                  >
                    <Icon name="chevron" size={17} />
                  </button>
                </article>
              );
            })}
          </div>
        ) : (
          <EmptyState
            icon="clipboard"
            title={search ? "No tasks match that search" : "Your task list is clear"}
            detail={search ? "Try a different title, owner, or control." : "Create a task to give evidence work a clear owner and due date."}
            action={!search ? <button className="button button-dark button-small" onClick={onNewTask} type="button">Create a task</button> : undefined}
          />
        )}
        <div className="table-footer">
          <span>{filtered.length} shown · {tasks.reduce((sum, task) => sum + task.attachments.length, 0)} metadata records</span>
          <span><Icon name="lock" size={13} />No files stored</span>
        </div>
      </section>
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

export function taskStatus(status: string): TaskStatus {
  return TASK_STATUSES.includes(status as TaskStatus) ? (status as TaskStatus) : "open";
}
