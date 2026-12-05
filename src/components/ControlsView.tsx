"use client";

import { useMemo, useState } from "react";
import {
  CONTROL_STATUSES,
  FRAMEWORKS,
  type Control,
  type ControlStatus,
} from "@/lib/domain";
import { EmptyState, formatDate } from "./OverviewView";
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

export function ControlsView({
  controls,
  search,
  busy,
  onUpdate,
}: {
  controls: Control[];
  search: string;
  busy: boolean;
  onUpdate: (id: string, patch: Partial<Control>) => void;
}) {
  const [statusFilter, setStatusFilter] = useState("all");
  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();
    return controls.filter((control) => {
      const matchesStatus = statusFilter === "all" || control.status === statusFilter;
      const matchesSearch =
        !query ||
        [
          control.key,
          control.title,
          control.description,
          control.owner,
          control.category,
          ...control.frameworks,
        ]
          .join(" ")
          .toLowerCase()
          .includes(query);
      return matchesStatus && matchesSearch;
    });
  }, [controls, search, statusFilter]);

  const readyCount = controls.filter((control) => control.status === "ready").length;

  return (
    <div className="page-stack">
      <div className="inline-notice">
        <span className="notice-icon"><Icon name="spark" size={16} /></span>
        <span><strong>Illustrative control library.</strong> Statuses and evidence labels are demo content, not a compliance determination.</span>
      </div>
      <section className="surface-card table-card">
        <div className="table-toolbar">
          <div className="table-summary">
            <strong>{controls.length} controls</strong>
            <span>{readyCount} marked ready in this demo</span>
          </div>
          <label className="filter-select">
            <Icon name="filter" size={15} />
            <select
              aria-label="Filter controls by status"
              onChange={(event) => setStatusFilter(event.target.value)}
              value={statusFilter}
            >
              <option value="all">All statuses</option>
              {CONTROL_STATUSES.map((status) => (
                <option key={status} value={status}>{status.replaceAll("_", " ")}</option>
              ))}
            </select>
          </label>
        </div>
        {filtered.length ? (
          <div className="responsive-table-wrap">
            <table className="data-table control-table">
              <thead>
                <tr>
                  <th>Control</th>
                  <th>Frameworks</th>
                  <th>Owner</th>
                  <th>Status</th>
                  <th>Evidence focus</th>
                  <th>Updated</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((control) => (
                  <tr key={control.id}>
                    <td>
                      <div className="control-name">
                        <span className="control-key">{control.key}</span>
                        <strong>{control.title}</strong>
                        <small>{control.category}</small>
                      </div>
                    </td>
                    <td>
                      <div className="framework-tags">
                        {control.frameworks.map((key) => {
                          const framework = FRAMEWORKS.find((item) => item.key === key);
                          return (
                            <span
                              className={`framework-tag tag-${framework?.tint ?? "blue"}`}
                              key={key}
                              title={framework?.name ?? key}
                            >
                              {key}
                            </span>
                          );
                        })}
                      </div>
                    </td>
                    <td>
                      <label className="inline-select owner-select">
                        <span className="avatar avatar-mini">{initials(control.owner)}</span>
                        <select
                          aria-label={`Owner for ${control.title}`}
                          disabled={busy}
                          onChange={(event) =>
                            onUpdate(control.id, { owner: event.target.value })
                          }
                          value={control.owner}
                        >
                          {!owners.includes(control.owner) ? (
                            <option value={control.owner}>{control.owner}</option>
                          ) : null}
                          {owners.map((owner) => <option key={owner} value={owner}>{owner}</option>)}
                        </select>
                      </label>
                    </td>
                    <td>
                      <label className="status-edit">
                        <StatusChip status={control.status} />
                        <select
                          aria-label={`Status for ${control.title}`}
                          disabled={busy}
                          onChange={(event) =>
                            onUpdate(control.id, {
                              status: event.target.value as ControlStatus,
                            })
                          }
                          value={control.status}
                        >
                          {CONTROL_STATUSES.map((status) => (
                            <option key={status} value={status}>{status.replaceAll("_", " ")}</option>
                          ))}
                        </select>
                      </label>
                    </td>
                    <td><span className="evidence-focus"><Icon name="file" size={15} />{control.evidenceLabel}</span></td>
                    <td className="muted-cell">{control.updatedAt ? formatDate(control.updatedAt) : "Recently"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <EmptyState
            icon="search"
            title="No controls match"
            detail={search ? "Try another search or clear the status filter." : "No controls have been added to this view."}
          />
        )}
        <div className="table-footer">
          <span>Showing {filtered.length} of {controls.length} controls</span>
          <span><Icon name="lock" size={13} />Demo statuses only</span>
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
