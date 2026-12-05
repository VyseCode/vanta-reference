"use client";

import type { FormEvent, ReactNode } from "react";
import type { AuditorRequest, Control, EvidenceTask, Risk, Vendor } from "@/lib/domain";
import { Icon } from "./Icon";

const owners = [
  "Jordan Ellis",
  "Avery Chen",
  "Sam Rivera",
  "Morgan Patel",
  "Casey Brooks",
  "Taylor Kim",
];

type Values = Record<string, string>;

function readForm(event: FormEvent<HTMLFormElement>) {
  event.preventDefault();
  return Object.fromEntries(
    Array.from(new FormData(event.currentTarget).entries()).map(([key, value]) => [
      key,
      String(value),
    ]),
  ) as Values;
}

function FormFooter({
  busy,
  submitLabel,
  onCancel,
}: {
  busy: boolean;
  submitLabel: string;
  onCancel?: () => void;
}) {
  return (
    <div className="form-footer">
      {onCancel ? <button className="button button-quiet" onClick={onCancel} type="button">Cancel</button> : null}
      <button className="button button-dark" disabled={busy} type="submit">
        {busy ? "Saving…" : submitLabel}
      </button>
    </div>
  );
}

export function FormError({ message }: { message: string }) {
  return message ? <div className="form-error" role="alert"><Icon name="activity" size={15} />{message}</div> : null;
}

function Field({
  label,
  children,
  hint,
  full = false,
}: {
  label: string;
  children: ReactNode;
  hint?: string;
  full?: boolean;
}) {
  return (
    <label className={`form-field${full ? " field-full" : ""}`}>
      <span>{label}</span>
      {children}
      {hint ? <small>{hint}</small> : null}
    </label>
  );
}

function OwnerOptions() {
  return owners.map((owner) => <option key={owner} value={owner}>{owner}</option>);
}

function ControlOptions({ controls }: { controls: Control[] }) {
  return controls.map((control) => <option key={control.id} value={control.id}>{control.key} · {control.title}</option>);
}

export function TaskForm({
  controls,
  busy,
  error,
  onSubmit,
  onCancel,
}: {
  controls: Control[];
  busy: boolean;
  error: string;
  onSubmit: (values: Values) => void;
  onCancel: () => void;
}) {
  return (
    <form className="action-form" onSubmit={(event) => onSubmit(readForm(event))}>
      <Field label="Task title"><input autoFocus maxLength={140} name="title" placeholder="e.g. Review access for core systems" required /></Field>
      <Field label="Description" full><textarea maxLength={420} name="description" placeholder="What should be reviewed or recorded?" required rows={3} /></Field>
      <div className="form-grid">
        <Field label="Owner"><select defaultValue="Jordan Ellis" name="owner" required><OwnerOptions /></select></Field>
        <Field label="Due date"><input name="dueDate" required type="date" /></Field>
        <Field label="Priority"><select defaultValue="medium" name="priority" required><option value="high">High</option><option value="medium">Medium</option><option value="low">Low</option></select></Field>
        <Field label="Linked control"><select defaultValue={controls[0]?.id ?? ""} name="controlId" required><ControlOptions controls={controls} /></select></Field>
      </div>
      <p className="form-info"><Icon name="lock" size={14} />Evidence is metadata-only. No files are accepted.</p>
      <FormError message={error} />
      <FormFooter busy={busy} onCancel={onCancel} submitLabel="Create task" />
    </form>
  );
}

export function RequestForm({
  controls,
  busy,
  error,
  onSubmit,
  onCancel,
}: {
  controls: Control[];
  busy: boolean;
  error: string;
  onSubmit: (values: Values) => void;
  onCancel: () => void;
}) {
  return (
    <form className="action-form" onSubmit={(event) => onSubmit(readForm(event))}>
      <Field label="Request title" full><input autoFocus maxLength={180} name="title" placeholder="What would the auditor like to review?" required /></Field>
      <div className="form-grid">
        <Field label="Reviewer"><input maxLength={100} name="reviewer" placeholder="e.g. Priya Nair" required /></Field>
        <Field label="Due date"><input name="dueDate" required type="date" /></Field>
        <Field label="Linked control" full><select defaultValue={controls[0]?.id ?? ""} name="controlId" required><ControlOptions controls={controls} /></select></Field>
      </div>
      <p className="form-info"><Icon name="lock" size={14} />This creates a local demo request. No message is sent to a reviewer.</p>
      <FormError message={error} />
      <FormFooter busy={busy} onCancel={onCancel} submitLabel="Create request" />
    </form>
  );
}

export function VendorForm({
  vendor,
  busy,
  error,
  onSubmit,
  onCancel,
}: {
  vendor?: Vendor;
  busy: boolean;
  error: string;
  onSubmit: (values: Values) => void;
  onCancel: () => void;
}) {
  return (
    <form className="action-form" onSubmit={(event) => onSubmit(readForm(event))}>
      <div className="form-grid">
        <Field label="Vendor name"><input autoFocus defaultValue={vendor?.name ?? ""} maxLength={140} name="name" placeholder="Fictional provider" required /></Field>
        <Field label="Category"><input defaultValue={vendor?.category ?? ""} maxLength={90} name="category" placeholder="e.g. Cloud infrastructure" required /></Field>
        <Field label="Owner"><select defaultValue={vendor?.owner ?? "Jordan Ellis"} name="owner" required>{vendor && !owners.includes(vendor.owner) ? <option value={vendor.owner}>{vendor.owner}</option> : null}<OwnerOptions /></select></Field>
        <Field label="Risk tier"><select defaultValue={vendor?.tier ?? "medium"} name="tier" required><option value="critical">Critical</option><option value="high">High</option><option value="medium">Medium</option><option value="low">Low</option></select></Field>
        <Field label="Status"><select defaultValue={vendor?.status ?? "active"} name="status" required><option value="active">Active</option><option value="under_review">Under review</option><option value="inactive">Inactive</option></select></Field>
        <Field label="Next review"><input defaultValue={vendor?.nextReview.slice(0, 10) ?? ""} name="nextReview" required type="date" /></Field>
      </div>
      <p className="form-info"><Icon name="cube" size={14} />Use fictional vendor names and synthetic inventory details.</p>
      <FormError message={error} />
      <FormFooter busy={busy} onCancel={onCancel} submitLabel={vendor ? "Save changes" : "Add vendor"} />
    </form>
  );
}

export function RiskForm({
  busy,
  error,
  onSubmit,
  onCancel,
}: {
  busy: boolean;
  error: string;
  onSubmit: (values: Values) => void;
  onCancel: () => void;
}) {
  return (
    <form className="action-form" onSubmit={(event) => onSubmit(readForm(event))}>
      <Field label="Risk title" full><input autoFocus maxLength={160} name="title" placeholder="Describe a fictional security risk" required /></Field>
      <Field label="Description" full><textarea maxLength={500} name="description" placeholder="What could happen and what might be affected?" required rows={3} /></Field>
      <div className="form-grid">
        <Field label="Owner"><select defaultValue="Jordan Ellis" name="owner" required><OwnerOptions /></select></Field>
        <Field label="Likelihood (1–5)"><select defaultValue="3" name="likelihood" required>{[1, 2, 3, 4, 5].map((n) => <option key={n} value={n}>{n}</option>)}</select></Field>
        <Field label="Impact (1–5)"><select defaultValue="3" name="impact" required>{[1, 2, 3, 4, 5].map((n) => <option key={n} value={n}>{n}</option>)}</select></Field>
        <Field label="Initial treatment (optional)"><input maxLength={500} name="treatment" placeholder="A short synthetic response" /></Field>
      </div>
      <p className="form-info"><Icon name="activity" size={14} />Scores are examples only, not a risk assessment.</p>
      <FormError message={error} />
      <FormFooter busy={busy} onCancel={onCancel} submitLabel="Add risk" />
    </form>
  );
}

export function MetadataForm({
  busy,
  error,
  task,
  onSubmit,
  onCancel,
}: {
  busy: boolean;
  error: string;
  task: EvidenceTask;
  onSubmit: (values: Values) => void;
  onCancel: () => void;
}) {
  return (
    <form className="action-form" onSubmit={(event) => onSubmit(readForm(event))}>
      <div className="metadata-banner metadata-banner-form"><Icon name="lock" size={15} /><span>No files or document content can be attached. Only descriptive metadata is stored.</span></div>
      <Field label="Evidence reference title"><input autoFocus maxLength={140} name="name" placeholder="e.g. Quarterly access review summary" required /></Field>
      <div className="form-grid">
        <Field label="Reference type"><input maxLength={80} name="kind" placeholder="e.g. Report metadata" required /></Field>
        <Field label="Source system or team"><input maxLength={120} name="source" placeholder="e.g. Identity operations" required /></Field>
      </div>
      <p className="form-info">For task: <strong>{task.title}</strong></p>
      <FormError message={error} />
      <FormFooter busy={busy} onCancel={onCancel} submitLabel="Save metadata" />
    </form>
  );
}

export function ResponseForm({
  busy,
  error,
  request,
  onSubmit,
  onCancel,
}: {
  busy: boolean;
  error: string;
  request: AuditorRequest;
  onSubmit: (values: Values) => void;
  onCancel: () => void;
}) {
  return (
    <form className="action-form" onSubmit={(event) => onSubmit(readForm(event))}>
      <div className="response-request-summary"><span className="eyebrow">AUDITOR REQUEST</span><strong>{request.title}</strong><small>Reviewer · {request.reviewer}</small></div>
      <Field label="Response note" hint="Use fictional text only. This note remains in local MongoDB and is not shared." full>
        <textarea autoFocus defaultValue={request.note} maxLength={600} name="note" placeholder="Write an illustrative response summary…" required rows={5} />
      </Field>
      <FormError message={error} />
      <FormFooter busy={busy} onCancel={onCancel} submitLabel="Save demo response" />
    </form>
  );
}

export function TreatmentForm({
  busy,
  error,
  risk,
  onSubmit,
  onCancel,
}: {
  busy: boolean;
  error: string;
  risk: Risk;
  onSubmit: (values: Values) => void;
  onCancel: () => void;
}) {
  return (
    <form className="action-form" onSubmit={(event) => onSubmit(readForm(event))}>
      <div className="response-request-summary"><span className="eyebrow">RISK TREATMENT</span><strong>{risk.title}</strong><small>Illustrative score · {risk.likelihood} × {risk.impact}</small></div>
      <Field label="Treatment notes" hint="Record synthetic mitigation notes only." full><textarea autoFocus defaultValue={risk.treatment} maxLength={500} name="treatment" placeholder="Describe a fictional mitigation step…" rows={4} /></Field>
      <Field label="Status"><select defaultValue={risk.status} name="status"><option value="open">Open</option><option value="mitigating">Mitigating</option><option value="mitigated">Mitigated</option></select></Field>
      <FormError message={error} />
      <FormFooter busy={busy} onCancel={onCancel} submitLabel="Save treatment" />
    </form>
  );
}

export type { Values as ActionFormValues };
