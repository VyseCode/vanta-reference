"use client";

import { useMemo, useState } from "react";
import type {
  AuditEvent,
  AuditorRequest,
  Control,
  Integration,
  Risk,
  Vendor,
} from "@/lib/domain";
import { EmptyState, eventIcon, formatDate, formatRelative } from "./OverviewView";
import { Icon } from "./Icon";
import { StatusChip } from "./StatusChip";

export function RequestsView({
  requests,
  controls,
  search,
  busy,
  onNewRequest,
  onUpdate,
  onRespond,
}: {
  requests: AuditorRequest[];
  controls: Control[];
  search: string;
  busy: boolean;
  onNewRequest: () => void;
  onUpdate: (id: string, patch: Partial<AuditorRequest>) => void;
  onRespond: (id: string) => void;
}) {
  const filtered = requests.filter((request) => {
    const control = controls.find((item) => item.id === request.controlId);
    return `${request.title} ${request.reviewer} ${control?.key ?? ""} ${control?.title ?? ""}`
      .toLowerCase()
      .includes(search.trim().toLowerCase());
  });
  const openCount = requests.filter((request) => request.status !== "answered").length;

  return (
    <div className="page-stack">
      <div className="inline-notice">
        <span className="notice-icon"><Icon name="lock" size={15} /></span>
        <span><strong>Auditor workflow demo.</strong> Responses are stored as text metadata only. Nothing is sent to a reviewer.</span>
      </div>
      <section className="surface-card table-card">
        <div className="table-toolbar">
          <div className="table-summary">
            <strong>{openCount} requests need a response</strong>
            <span>{requests.length} total in this illustrative workspace</span>
          </div>
          <button className="button button-dark button-small" onClick={onNewRequest} type="button">
            <Icon name="plus" size={15} /> New request
          </button>
        </div>
        {filtered.length ? (
          <div className="responsive-table-wrap">
            <table className="data-table request-table">
              <thead>
                <tr><th>Request</th><th>Control</th><th>Reviewer</th><th>Due</th><th>Status</th><th>Next step</th></tr>
              </thead>
              <tbody>
                {filtered.map((request) => {
                  const control = controls.find((item) => item.id === request.controlId);
                  return (
                    <tr key={request.id}>
                      <td><div className="request-name"><strong>{request.title}</strong>{request.note ? <small>{request.note}</small> : null}</div></td>
                      <td><span className="control-reference">{control?.key ?? "—"}<small>{control?.title ?? "No linked control"}</small></span></td>
                      <td><span className="reviewer-cell"><span className="avatar avatar-mini">{initials(request.reviewer)}</span>{request.reviewer}</span></td>
                      <td className="muted-cell">{formatDate(request.dueDate)}</td>
                      <td><StatusChip status={request.status} /></td>
                      <td>
                        {request.status === "open" ? (
                          <button
                            className="table-action"
                            disabled={busy}
                            onClick={() => onUpdate(request.id, { status: "in_review" })}
                            type="button"
                          >Start review <Icon name="arrow" size={13} /></button>
                        ) : (
                          <button
                            className={`table-action ${request.status === "answered" ? "table-action-muted" : ""}`}
                            disabled={busy}
                            onClick={() => onRespond(request.id)}
                            type="button"
                          >{request.status === "answered" ? "Edit response" : "Record response"} <Icon name="arrow" size={13} /></button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <EmptyState
            icon="file"
            title={search ? "No requests match your search" : "No auditor requests yet"}
            detail={search ? "Try a reviewer, request title, or control." : "Create a fictional request to exercise the review workflow."}
            action={!search ? <button className="button button-dark button-small" onClick={onNewRequest} type="button">Create request</button> : undefined}
          />
        )}
        <div className="table-footer"><span>{filtered.length} shown</span><span><Icon name="file" size={13} />Text-only demo responses</span></div>
      </section>
    </div>
  );
}

export function RisksView({
  risks,
  search,
  busy,
  onNewRisk,
  onUpdate,
  onEditTreatment,
}: {
  risks: Risk[];
  search: string;
  busy: boolean;
  onNewRisk: () => void;
  onUpdate: (id: string, patch: Partial<Risk>) => void;
  onEditTreatment: (id: string) => void;
}) {
  const filtered = risks.filter((risk) =>
    `${risk.title} ${risk.description} ${risk.owner} ${risk.treatment}`
      .toLowerCase()
      .includes(search.trim().toLowerCase()),
  );
  const active = risks.filter((risk) => risk.status !== "mitigated").length;
  const high = risks.filter((risk) => risk.likelihood * risk.impact >= 15 && risk.status !== "mitigated").length;

  return (
    <div className="page-stack">
      <div className="inline-notice">
        <span className="notice-icon"><Icon name="spark" size={15} /></span>
        <span><strong>Fictional risk register.</strong> Scores and treatments are examples for product exploration, not a risk assessment.</span>
      </div>
      <div className="risk-summary-grid">
        <div className="risk-summary-card"><span>ACTIVE ITEMS</span><strong>{active}</strong><small>Open or being treated</small></div>
        <div className="risk-summary-card"><span>HIGH EXPOSURE</span><strong>{high}</strong><small>Illustrative score ≥ 15</small></div>
        <div className="risk-summary-card"><span>MITIGATED</span><strong>{risks.filter((risk) => risk.status === "mitigated").length}</strong><small>Marked mitigated in demo</small></div>
        <div className="risk-summary-action"><button className="button button-dark button-small" onClick={onNewRisk} type="button"><Icon name="plus" size={15} />Add risk</button></div>
      </div>
      {filtered.length ? (
        <div className="risk-grid">
          {filtered.map((risk) => {
            const score = risk.likelihood * risk.impact;
            return (
              <article className={`surface-card risk-card ${risk.status === "mitigated" ? "risk-card-muted" : ""}`} key={risk.id}>
                <div className="risk-card-top">
                  <div className={`risk-score ${score >= 15 ? "risk-score-high" : score >= 8 ? "risk-score-medium" : "risk-score-low"}`}>
                    <strong>{score}</strong><small>score</small>
                  </div>
                  <StatusChip status={risk.status} />
                  <button
                    aria-label={`Edit treatment for ${risk.title}`}
                    className="icon-button risk-more"
                    onClick={() => onEditTreatment(risk.id)}
                    type="button"
                  ><Icon name="dots" size={17} /></button>
                </div>
                <div className="risk-card-content">
                  <h3>{risk.title}</h3>
                  <p>{risk.description}</p>
                </div>
                <div className="risk-matrix">
                  <span><small>Likelihood</small><b>{risk.likelihood} / 5</b></span>
                  <span><small>Impact</small><b>{risk.impact} / 5</b></span>
                  <span><small>Owner</small><b><span className="avatar avatar-mini">{initials(risk.owner)}</span>{risk.owner}</b></span>
                </div>
                <div className="risk-treatment">
                  <span className="eyebrow">TREATMENT</span>
                  <p>{risk.treatment || "No treatment notes recorded yet."}</p>
                </div>
                <div className="risk-card-footer">
                  <button className="text-button" onClick={() => onEditTreatment(risk.id)} type="button">
                    {risk.treatment ? "Edit treatment" : "Add treatment"}
                  </button>
                  {risk.status === "open" ? (
                    <button className="button button-soft button-small" disabled={busy} onClick={() => onUpdate(risk.id, { status: "mitigating" })} type="button">Start mitigation</button>
                  ) : risk.status === "mitigating" ? (
                    <button className="button button-dark button-small" disabled={busy} onClick={() => onUpdate(risk.id, { status: "mitigated" })} type="button"><Icon name="check" size={14} />Mark mitigated</button>
                  ) : (
                    <button className="text-button" disabled={busy} onClick={() => onUpdate(risk.id, { status: "open" })} type="button">Reopen</button>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      ) : (
        <section className="surface-card"><EmptyState icon="activity" title={search ? "No risks match your search" : "No risks recorded"} detail={search ? "Try a different title, owner, or treatment." : "Add a fictional risk to track an owner and treatment."} /></section>
      )}
    </div>
  );
}

export function VendorsView({
  vendors,
  search,
  busy,
  onNewVendor,
  onEdit,
  onDelete,
}: {
  vendors: Vendor[];
  search: string;
  busy: boolean;
  onNewVendor: () => void;
  onEdit: (vendor: Vendor) => void;
  onDelete: (vendor: Vendor) => void;
}) {
  const [statusFilter, setStatusFilter] = useState("all");
  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();
    return vendors.filter((vendor) => {
      const matchesStatus = statusFilter === "all" || vendor.status === statusFilter;
      const matchesSearch = `${vendor.name} ${vendor.category} ${vendor.owner} ${vendor.tier}`
        .toLowerCase()
        .includes(query);
      return matchesStatus && matchesSearch;
    });
  }, [search, statusFilter, vendors]);

  return (
    <div className="page-stack">
      <div className="inline-notice">
        <span className="notice-icon"><Icon name="cube" size={15} /></span>
        <span><strong>Synthetic vendor inventory.</strong> These names are fictional; no vendor assessments or service connections are present.</span>
      </div>
      <section className="surface-card table-card">
        <div className="table-toolbar">
          <div className="table-summary"><strong>{vendors.length} vendors</strong><span>Third-party inventory · demo records only</span></div>
          <div className="toolbar-actions">
            <label className="filter-select"><Icon name="filter" size={15} /><select aria-label="Filter vendors by status" onChange={(event) => setStatusFilter(event.target.value)} value={statusFilter}><option value="all">All statuses</option><option value="active">Active</option><option value="under_review">Under review</option><option value="inactive">Inactive</option></select></label>
            <button className="button button-dark button-small" onClick={onNewVendor} type="button"><Icon name="plus" size={15} />Add vendor</button>
          </div>
        </div>
        {filtered.length ? (
          <div className="responsive-table-wrap">
            <table className="data-table vendor-table">
              <thead><tr><th>Vendor</th><th>Category</th><th>Owner</th><th>Tier</th><th>Status</th><th>Next review</th><th><span className="sr-only">Actions</span></th></tr></thead>
              <tbody>
                {filtered.map((vendor) => (
                  <tr key={vendor.id}>
                    <td><div className="vendor-name-cell"><span className="vendor-logo">{vendor.name.slice(0, 1)}</span><strong>{vendor.name}</strong></div></td>
                    <td className="muted-cell">{vendor.category}</td>
                    <td><span className="reviewer-cell"><span className="avatar avatar-mini">{initials(vendor.owner)}</span>{vendor.owner}</span></td>
                    <td><StatusChip status={vendor.tier} subtle /></td>
                    <td><StatusChip status={vendor.status} /></td>
                    <td className="muted-cell">{formatDate(vendor.nextReview)}</td>
                    <td><div className="vendor-actions"><button className="table-action" disabled={busy} onClick={() => onEdit(vendor)} type="button">Edit</button><button className="table-action table-action-danger" disabled={busy} onClick={() => onDelete(vendor)} type="button">Remove</button></div></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <EmptyState icon="cube" title={search ? "No vendors match your search" : "No vendors yet"} detail={search ? "Try another name, category, or owner." : "Add a fictional vendor to try the inventory workflow."} action={!search ? <button className="button button-dark button-small" onClick={onNewVendor} type="button">Add vendor</button> : undefined} />
        )}
        <div className="table-footer"><span>{filtered.length} shown</span><span><Icon name="lock" size={13} />No third-party connections</span></div>
      </section>
    </div>
  );
}

export function IntegrationsView({
  integrations,
  search,
  busy,
  onCheck,
  onUpdate,
}: {
  integrations: Integration[];
  search: string;
  busy: boolean;
  onCheck: (id: string) => void;
  onUpdate: (id: string, patch: Partial<Integration>) => void;
}) {
  const filtered = integrations.filter((integration) =>
    `${integration.name} ${integration.category} ${integration.detail}`
      .toLowerCase()
      .includes(search.trim().toLowerCase()),
  );
  const healthyCount = integrations.filter((item) => item.health === "healthy").length;

  return (
    <div className="page-stack">
      <div className="inline-notice">
        <span className="notice-icon"><Icon name="plug" size={15} /></span>
        <span><strong>Mock integrations only.</strong> Health checks update local demo status and never contact or authenticate with a real service.</span>
      </div>
      <div className="integration-summary">
        <div><span className="integration-summary-icon"><Icon name="activity" size={18} /></span><span><strong>{healthyCount} of {integrations.length}</strong><small>illustrative connectors healthy</small></span></div>
        <span className="integration-summary-note"><span className="status-dot" />Local status only</span>
      </div>
      {filtered.length ? (
        <div className="integration-grid">
          {filtered.map((integration) => (
            <article className="surface-card integration-card" key={integration.id}>
              <div className="integration-card-top">
                <span className={`integration-logo integration-${slug(integration.name)}`}>{integration.name.slice(0, 1)}</span>
                <StatusChip status={integration.health} />
              </div>
              <div className="integration-title-row"><h3>{integration.name}</h3><span>{integration.category}</span></div>
              <p>{integration.detail}</p>
              <div className="integration-sync"><Icon name="clock" size={13} />Last demo check {formatRelative(integration.lastSync)}</div>
              <div className="integration-actions">
                <button className="button button-soft button-small" disabled={busy} onClick={() => onCheck(integration.id)} type="button">
                  {integration.health === "paused" ? "Check demo status" : "Run demo check"}
                </button>
                {integration.health === "paused" ? (
                  <button className="text-button" disabled={busy} onClick={() => onUpdate(integration.id, { health: "healthy" })} type="button">Resume</button>
                ) : (
                  <button className="text-button" disabled={busy} onClick={() => onUpdate(integration.id, { health: "paused" })} type="button">Pause</button>
                )}
              </div>
            </article>
          ))}
        </div>
      ) : (
        <section className="surface-card"><EmptyState icon="plug" title={search ? "No mock integrations match" : "No integrations configured"} detail={search ? "Try a different integration name or category." : "Demo connectors will appear here when available."} /></section>
      )}
    </div>
  );
}

export function ActivityView({
  events,
  search,
}: {
  events: AuditEvent[];
  search: string;
}) {
  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();
    return events.filter((event) =>
      `${event.actor} ${event.action} ${event.subject} ${event.detail} ${event.category}`
        .toLowerCase()
        .includes(query),
    );
  }, [events, search]);

  return (
    <div className="page-stack">
      <div className="inline-notice">
        <span className="notice-icon"><Icon name="clock" size={15} /></span>
        <span><strong>Local audit timeline.</strong> Activity is synthetic and records only changes made in this demonstration workspace.</span>
      </div>
      <section className="surface-card timeline-card">
        <div className="card-heading">
          <div><span className="eyebrow">WORKSPACE HISTORY</span><h2>Recent changes</h2></div>
          <span className="timeline-count">{filtered.length} events</span>
        </div>
        {filtered.length ? (
          <div className="timeline-list">
            {filtered.map((event) => (
              <article className="timeline-event" key={event.id}>
                <span className={`event-marker marker-${event.category}`}><Icon name={eventIcon(event.category)} size={14} /></span>
                <div className="timeline-event-content">
                  <div className="timeline-event-title"><strong>{event.actor}</strong><span>{event.action}</span><b>{event.subject}</b></div>
                  <p>{event.detail}</p>
                  <span className="timeline-category">{event.category}</span>
                </div>
                <time>{formatRelative(event.timestamp)}</time>
              </article>
            ))}
          </div>
        ) : (
          <EmptyState icon="clock" title={search ? "No events match your search" : "No activity yet"} detail={search ? "Try a different person, record, or action." : "Updates to this workspace will be captured here."} />
        )}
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

function slug(value: string) {
  return value.toLowerCase().replaceAll(" ", "-");
}
