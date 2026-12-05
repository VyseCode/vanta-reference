"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import type {
  AuditorRequest,
  Control,
  EvidenceMetadata,
  EvidenceTask,
  Integration,
  Risk,
  Vendor,
  WorkspaceSettings,
} from "@/lib/domain";
import { calculateFrameworkReadiness } from "@/lib/domain";
import type { ActionFormValues } from "./ActionForms";
import {
  FormError,
  MetadataForm,
  RequestForm,
  ResponseForm,
  RiskForm,
  TaskForm,
  TreatmentForm,
  VendorForm,
} from "./ActionForms";
import { ControlsView } from "./ControlsView";
import { Icon } from "./Icon";
import { Modal } from "./Modal";
import {
  ActivityView,
  IntegrationsView,
  RequestsView,
  RisksView,
  VendorsView,
} from "./OperationsViews";
import { OverviewView } from "./OverviewView";
import { Sidebar, type ViewKey } from "./Sidebar";
import { TasksView } from "./TasksView";
import { TaskPanel } from "./TaskPanel";
import { TrustView } from "./TrustView";

type ModalKind =
  | "task"
  | "request"
  | "vendor"
  | "risk"
  | "metadata"
  | "response"
  | "treatment"
  | "editVendor"
  | "removeVendor"
  | null;

type WorkspaceData = {
  controls: Control[];
  tasks: EvidenceTask[];
  requests: AuditorRequest[];
  vendors: Vendor[];
  risks: Risk[];
  integrations: Integration[];
  events: import("@/lib/domain").AuditEvent[];
  settings: WorkspaceSettings | null;
};

const emptyData: WorkspaceData = {
  controls: [],
  tasks: [],
  requests: [],
  vendors: [],
  risks: [],
  integrations: [],
  events: [],
  settings: null,
};

const headingByView: Record<ViewKey, { title: string; subtitle: string }> = {
  overview: {
    title: "Overview",
    subtitle: "Your security program, at a glance.",
  },
  trust: {
    title: "Trust center",
    subtitle: "A private, fictional preview of your security story.",
  },
  controls: {
    title: "Control library",
    subtitle: "Browse the controls supporting your illustrative framework program.",
  },
  tasks: {
    title: "Evidence tasks",
    subtitle: "Keep evidence work clear, owned, and metadata-only.",
  },
  requests: {
    title: "Auditor requests",
    subtitle: "Triage and respond to fictional audit requests.",
  },
  risks: {
    title: "Risk register",
    subtitle: "Track example risks and their mitigation notes.",
  },
  vendors: {
    title: "Vendor inventory",
    subtitle: "Manage fictional third-party records and review dates.",
  },
  integrations: {
    title: "Integrations",
    subtitle: "Review mock connector health without contacting real services.",
  },
  activity: {
    title: "Audit timeline",
    subtitle: "A local history of changes made in this demonstration workspace.",
  },
};

async function api<T>(url: string, init?: RequestInit): Promise<T> {
  const response = await fetch(url, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...init?.headers,
    },
  });
  const result = (await response.json()) as { data?: T; error?: string };
  if (!response.ok) {
    throw new Error(result.error ?? "The request could not be completed.");
  }
  return result.data as T;
}

export function Workspace() {
  const [view, setView] = useState<ViewKey>("overview");
  const [data, setData] = useState<WorkspaceData>(emptyData);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [modal, setModal] = useState<ModalKind>(null);
  const [activeId, setActiveId] = useState("");
  const [selectedTaskId, setSelectedTaskId] = useState("");
  const [actionError, setActionError] = useState("");
  const [apiError, setApiError] = useState("");
  const [toast, setToast] = useState("");

  const reload = useCallback(async () => {
    try {
      const [
        controls,
        tasks,
        requests,
        vendors,
        risks,
        integrations,
        events,
        settings,
      ] = await Promise.all([
        api<Control[]>("/api/controls"),
        api<EvidenceTask[]>("/api/tasks"),
        api<AuditorRequest[]>("/api/requests"),
        api<Vendor[]>("/api/vendors"),
        api<Risk[]>("/api/risks"),
        api<Integration[]>("/api/integrations"),
        api<WorkspaceData["events"]>("/api/events"),
        api<WorkspaceSettings>("/api/settings"),
      ]);
      setData({
        controls,
        tasks,
        requests,
        vendors,
        risks,
        integrations,
        events,
        settings,
      });
      setApiError("");
      return true;
    } catch (error) {
      setApiError(
        error instanceof Error
          ? error.message
          : "Workspace data could not be loaded. Check MongoDB and retry.",
      );
      return false;
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    // Load persisted workspace data; state updates happen after the API requests resolve.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void reload();
  }, [reload]);

  const selectedTask = data.tasks.find((task) => task.id === selectedTaskId);
  const selectedRequest = data.requests.find((request) => request.id === activeId);
  const selectedRisk = data.risks.find((risk) => risk.id === activeId);
  const selectedVendor = data.vendors.find((vendor) => vendor.id === activeId);
  const activeHeading = headingByView[view];

  const readiness = useMemo(
    () => calculateFrameworkReadiness(data.controls, data.settings?.frameworkTargets),
    [data.controls, data.settings?.frameworkTargets],
  );

  const openModal = (kind: Exclude<ModalKind, null>, id = "") => {
    setActionError("");
    setActiveId(id);
    setModal(kind);
  };

  const closeModal = () => {
    if (busy) return;
    setModal(null);
    setActionError("");
    setActiveId("");
  };

  const navigate = (nextView: ViewKey) => {
    setView(nextView);
    setActionError("");
  };

  const mutate = async (
    action: () => Promise<unknown>,
    successMessage: string,
    onSuccess?: () => void,
  ) => {
    setBusy(true);
    setActionError("");
    try {
      await action();
      const refreshed = await reload();
      if (!refreshed) {
        throw new Error("Saved, but the latest workspace data could not be loaded.");
      }
      onSuccess?.();
      setToast(successMessage);
      window.setTimeout(() => setToast(""), 3200);
    } catch (error) {
      setActionError(
        error instanceof Error
          ? error.message
          : "The change could not be saved. Check MongoDB and try again.",
      );
    } finally {
      setBusy(false);
    }
  };

  const createTask = (values: ActionFormValues) => {
    void mutate(
      () =>
        api("/api/tasks", {
          method: "POST",
          body: JSON.stringify({ ...values, status: "open", attachments: [] }),
        }),
      "Evidence task created.",
      () => setModal(null),
    );
  };

  const createRequest = (values: ActionFormValues) => {
    void mutate(
      () =>
        api("/api/requests", {
          method: "POST",
          body: JSON.stringify({ ...values, status: "open", note: "" }),
        }),
      "Auditor request added.",
      () => setModal(null),
    );
  };

  const createVendor = (values: ActionFormValues) => {
    void mutate(
      () => api("/api/vendors", { method: "POST", body: JSON.stringify(values) }),
      "Vendor added to the inventory.",
      () => setModal(null),
    );
  };

  const updateVendor = (values: ActionFormValues) => {
    if (!activeId) return;
    void mutate(
      () =>
        api(`/api/vendors/${activeId}`, {
          method: "PATCH",
          body: JSON.stringify(values),
        }),
      "Vendor details updated.",
      () => setModal(null),
    );
  };

  const createRisk = (values: ActionFormValues) => {
    void mutate(
      () =>
        api("/api/risks", {
          method: "POST",
          body: JSON.stringify({
            ...values,
            likelihood: Number(values.likelihood),
            impact: Number(values.impact),
            status: "open",
          }),
        }),
      "Risk added to the register.",
      () => setModal(null),
    );
  };

  const updateControl = (id: string, patch: Partial<Control>) => {
    void mutate(
      () => api(`/api/controls/${id}`, { method: "PATCH", body: JSON.stringify(patch) }),
      "Control updated.",
    );
  };

  const updateTask = (id: string, patch: Partial<EvidenceTask>) => {
    void mutate(
      () => api(`/api/tasks/${id}`, { method: "PATCH", body: JSON.stringify(patch) }),
      patch.status === "complete" ? "Task marked complete." : "Task updated.",
    );
  };

  const saveMetadata = (values: ActionFormValues) => {
    const task = data.tasks.find((item) => item.id === activeId);
    if (!task) return;
    const attachment: EvidenceMetadata = {
      name: values.name,
      kind: values.kind,
      source: values.source,
      addedAt: new Date().toISOString().slice(0, 10),
    };
    void mutate(
      () =>
        api(`/api/tasks/${task.id}`, {
          method: "PATCH",
          body: JSON.stringify({ attachments: [...task.attachments, attachment] }),
        }),
      "Evidence metadata saved.",
      () => setModal(null),
    );
  };

  const updateRequest = (id: string, patch: Partial<AuditorRequest>) => {
    void mutate(
      () => api(`/api/requests/${id}`, { method: "PATCH", body: JSON.stringify(patch) }),
      patch.status === "in_review" ? "Request moved to review." : "Request updated.",
    );
  };

  const saveResponse = (values: ActionFormValues) => {
    if (!activeId) return;
    void mutate(
      () =>
        api(`/api/requests/${activeId}`, {
          method: "PATCH",
          body: JSON.stringify({ note: values.note, status: "answered" }),
        }),
      "Demo response saved.",
      () => setModal(null),
    );
  };

  const updateRisk = (id: string, patch: Partial<Risk>) => {
    void mutate(
      () => api(`/api/risks/${id}`, { method: "PATCH", body: JSON.stringify(patch) }),
      patch.status === "mitigated" ? "Risk marked mitigated." : "Risk updated.",
    );
  };

  const saveTreatment = (values: ActionFormValues) => {
    if (!activeId) return;
    void mutate(
      () =>
        api(`/api/risks/${activeId}`, {
          method: "PATCH",
          body: JSON.stringify({ treatment: values.treatment, status: values.status }),
        }),
      "Risk treatment saved.",
      () => setModal(null),
    );
  };

  const removeVendor = () => {
    if (!activeId) return;
    void mutate(
      () => api(`/api/vendors/${activeId}`, { method: "DELETE" }),
      "Vendor removed.",
      () => setModal(null),
    );
  };

  const updateIntegration = (id: string, patch: Partial<Integration>) => {
    void mutate(
      () => api(`/api/integrations/${id}`, { method: "PATCH", body: JSON.stringify(patch) }),
      patch.health === "paused" ? "Demo connector paused." : "Demo connector resumed.",
    );
  };

  const checkIntegration = (id: string) => {
    void mutate(
      () => api(`/api/integrations/${id}/check`, { method: "POST" }),
      "Demo integration status refreshed. No service was contacted.",
    );
  };

  const saveSettings = (patch: Partial<WorkspaceSettings>) => {
    void mutate(
      () => api("/api/settings", { method: "PATCH", body: JSON.stringify(patch) }),
      "Trust center settings saved.",
    );
  };

  const submitMetadata = (values: ActionFormValues) => saveMetadata(values);
  const newAction =
    view === "tasks"
      ? { label: "New task", onClick: () => openModal("task") }
      : view === "requests"
        ? { label: "New request", onClick: () => openModal("request") }
        : view === "risks"
          ? { label: "Add risk", onClick: () => openModal("risk") }
          : view === "vendors"
            ? { label: "Add vendor", onClick: () => openModal("vendor") }
            : null;

  return (
    <div className="app-shell">
      <Sidebar
        active={view}
        companyName={data.settings?.companyName ?? "Northstar Labs"}
        mobileOpen={mobileOpen}
        onClose={() => setMobileOpen(false)}
        onNavigate={navigate}
        requestCount={data.requests.filter((request) => request.status !== "answered").length}
        taskCount={data.tasks.filter((task) => task.status !== "complete").length}
        workspaceName={data.settings?.workspaceName ?? "Security workspace"}
      />
      <main className="workspace-main">
        <header className="topbar">
          <div className="topbar-left">
            <button
              aria-label="Open navigation"
              className="icon-button mobile-menu-button"
              onClick={() => setMobileOpen(true)}
              type="button"
            ><Icon name="grid" size={19} /></button>
            <div className="breadcrumb"><span>{data.settings?.companyName ?? "Northstar Labs"}</span><Icon name="chevron" size={14} /><strong>{activeHeading.title}</strong></div>
          </div>
          <div className="topbar-right">
            <label className="global-search">
              <Icon name="search" size={16} />
              <input
                aria-label="Search current view"
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search this view"
                type="search"
                value={search}
              />
              <kbd>/</kbd>
            </label>
            {newAction ? (
              <button className="button button-dark topbar-action" onClick={newAction.onClick} type="button">
                <Icon name="plus" size={15} />{newAction.label}
              </button>
            ) : (
              <span className="demo-topbar-pill"><span />DEMO WORKSPACE</span>
            )}
          </div>
        </header>

        <div className="page-container">
          <div className="page-heading">
            <div>
              <div className="breadcrumbs-mobile">SECURITY &amp; TRUST</div>
              <h1>{activeHeading.title}</h1>
              <p>{activeHeading.subtitle}</p>
            </div>
            {view === "overview" ? (
              <div className="heading-meta"><span className="last-saved-dot" />Local data · saved automatically</div>
            ) : null}
          </div>

          {apiError ? (
            <div className="error-banner" role="alert">
              <Icon name="activity" size={17} />
              <span><strong>Workspace data unavailable.</strong> {apiError}</span>
              <button className="text-button" onClick={() => { setLoading(true); void reload(); }} type="button">Retry</button>
            </div>
          ) : null}
          {actionError && !modal ? <div className="error-banner" role="alert"><Icon name="activity" size={16} />{actionError}</div> : null}
          {toast ? <div className="toast-message" role="status"><Icon name="check" size={16} />{toast}</div> : null}

          {loading ? (
            <div className="loading-view" role="status"><span className="loading-spinner" /><span>Loading your workspace…</span></div>
          ) : (
            <>
              {view === "overview" ? (
                <OverviewView
                  controls={data.controls}
                  events={data.events}
                  onNewTask={() => openModal("task")}
                  onNavigate={navigate}
                  onSelectTask={setSelectedTaskId}
                  requests={data.requests}
                  risks={data.risks}
                  settings={data.settings}
                  tasks={data.tasks}
                />
              ) : null}
              {view === "trust" ? (
                <TrustView
                  busy={busy}
                  onSave={saveSettings}
                  readiness={readiness}
                  settings={data.settings}
                />
              ) : null}
              {view === "controls" ? (
                <ControlsView
                  busy={busy}
                  controls={data.controls}
                  onUpdate={updateControl}
                  search={search}
                />
              ) : null}
              {view === "tasks" ? (
                <TasksView
                  busy={busy}
                  controls={data.controls}
                  onNewTask={() => openModal("task")}
                  onOpenTask={setSelectedTaskId}
                  onUpdateTask={updateTask}
                  search={search}
                  tasks={data.tasks}
                />
              ) : null}
              {view === "requests" ? (
                <RequestsView
                  busy={busy}
                  controls={data.controls}
                  onNewRequest={() => openModal("request")}
                  onRespond={(id) => openModal("response", id)}
                  onUpdate={updateRequest}
                  requests={data.requests}
                  search={search}
                />
              ) : null}
              {view === "risks" ? (
                <RisksView
                  busy={busy}
                  onEditTreatment={(id) => openModal("treatment", id)}
                  onNewRisk={() => openModal("risk")}
                  onUpdate={updateRisk}
                  risks={data.risks}
                  search={search}
                />
              ) : null}
              {view === "vendors" ? (
                <VendorsView
                  busy={busy}
                  onDelete={(vendor) => openModal("removeVendor", vendor.id)}
                  onEdit={(vendor) => openModal("editVendor", vendor.id)}
                  onNewVendor={() => openModal("vendor")}
                  search={search}
                  vendors={data.vendors}
                />
              ) : null}
              {view === "integrations" ? (
                <IntegrationsView
                  busy={busy}
                  integrations={data.integrations}
                  onCheck={checkIntegration}
                  onUpdate={updateIntegration}
                  search={search}
                />
              ) : null}
              {view === "activity" ? <ActivityView events={data.events} search={search} /> : null}
            </>
          )}
        </div>
      </main>

      {selectedTask ? (
        <TaskPanel
          busy={busy}
          control={data.controls.find((control) => control.id === selectedTask.controlId)}
          onAddMetadata={() => openModal("metadata", selectedTask.id)}
          onAssign={(owner) => updateTask(selectedTask.id, { owner })}
          onClose={() => setSelectedTaskId("")}
          onComplete={() =>
            updateTask(selectedTask.id, {
              status: selectedTask.status === "complete" ? "open" : "complete",
            })
          }
          task={selectedTask}
        />
      ) : null}

      {modal === "task" ? (
        <Modal description="Give evidence work a clear owner, due date, and control." onClose={closeModal} title="Create evidence task">
          <TaskForm busy={busy} controls={data.controls} error={actionError} onCancel={closeModal} onSubmit={createTask} />
        </Modal>
      ) : null}
      {modal === "request" ? (
        <Modal description="Add a fictional auditor request to the local workspace." onClose={closeModal} title="New auditor request">
          <RequestForm busy={busy} controls={data.controls} error={actionError} onCancel={closeModal} onSubmit={createRequest} />
        </Modal>
      ) : null}
      {modal === "vendor" ? (
        <Modal description="Create a synthetic third-party inventory record." onClose={closeModal} title="Add vendor">
          <VendorForm busy={busy} error={actionError} onCancel={closeModal} onSubmit={createVendor} />
        </Modal>
      ) : null}
      {modal === "editVendor" && selectedVendor ? (
        <Modal description="Update a fictional third-party inventory record." onClose={closeModal} title="Edit vendor">
          <VendorForm busy={busy} error={actionError} onCancel={closeModal} onSubmit={updateVendor} vendor={selectedVendor} />
        </Modal>
      ) : null}
      {modal === "risk" ? (
        <Modal description="Add a fictional risk with an owner and example scores." onClose={closeModal} title="Add risk">
          <RiskForm busy={busy} error={actionError} onCancel={closeModal} onSubmit={createRisk} />
        </Modal>
      ) : null}
      {modal === "metadata" && selectedTask ? (
        <Modal description="Record descriptive metadata only; no evidence files can be uploaded." onClose={closeModal} title="Add evidence metadata">
          <MetadataForm busy={busy} error={actionError} onCancel={closeModal} onSubmit={submitMetadata} task={selectedTask} />
        </Modal>
      ) : null}
      {modal === "response" && selectedRequest ? (
        <Modal description="Record a local response note. Nothing is shared with a reviewer." onClose={closeModal} title="Respond to request">
          <ResponseForm busy={busy} error={actionError} onCancel={closeModal} onSubmit={saveResponse} request={selectedRequest} />
        </Modal>
      ) : null}
      {modal === "treatment" && selectedRisk ? (
        <Modal description="Update example mitigation notes and status." onClose={closeModal} title="Edit risk treatment">
          <TreatmentForm busy={busy} error={actionError} onCancel={closeModal} onSubmit={saveTreatment} risk={selectedRisk} />
        </Modal>
      ) : null}
      {modal === "removeVendor" && selectedVendor ? (
        <Modal description="This removes a fictional vendor from this local workspace." onClose={closeModal} title="Remove vendor">
          <div className="confirm-content">
            <span className="confirm-icon"><Icon name="cube" size={20} /></span>
            <p>Remove <strong>{selectedVendor.name}</strong> from the illustrative vendor inventory?</p>
            <FormError message={actionError} />
            <div className="form-footer">
              <button className="button button-quiet" disabled={busy} onClick={closeModal} type="button">Keep vendor</button>
              <button className="button button-danger" disabled={busy} onClick={removeVendor} type="button">{busy ? "Removing…" : "Remove vendor"}</button>
            </div>
          </div>
        </Modal>
      ) : null}
    </div>
  );
}
