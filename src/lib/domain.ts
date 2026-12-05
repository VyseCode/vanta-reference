export const FRAMEWORKS = [
  {
    key: "SOC 2",
    name: "SOC 2 Type II",
    description: "Security, availability & confidentiality",
    tint: "violet",
    target: "Aug 2026",
  },
  {
    key: "ISO 27001",
    name: "ISO 27001",
    description: "Information security management",
    tint: "blue",
    target: "Oct 2026",
  },
  {
    key: "GDPR",
    name: "GDPR",
    description: "Privacy & data protection",
    tint: "green",
    target: "Ongoing",
  },
] as const;

export type FrameworkKey = (typeof FRAMEWORKS)[number]["key"];

export const CONTROL_STATUSES = [
  "ready",
  "in_progress",
  "needs_attention",
  "not_started",
] as const;
export type ControlStatus = (typeof CONTROL_STATUSES)[number];

export const TASK_STATUSES = ["open", "in_progress", "complete"] as const;
export type TaskStatus = (typeof TASK_STATUSES)[number];
export const PRIORITIES = ["high", "medium", "low"] as const;
export type Priority = (typeof PRIORITIES)[number];

export const REQUEST_STATUSES = ["open", "in_review", "answered"] as const;
export type RequestStatus = (typeof REQUEST_STATUSES)[number];

export const VENDOR_STATUSES = ["active", "under_review", "inactive"] as const;
export type VendorStatus = (typeof VENDOR_STATUSES)[number];
export const VENDOR_TIERS = ["critical", "high", "medium", "low"] as const;
export type VendorTier = (typeof VENDOR_TIERS)[number];

export const RISK_STATUSES = ["open", "mitigating", "mitigated"] as const;
export type RiskStatus = (typeof RISK_STATUSES)[number];
export const INTEGRATION_HEALTH = ["healthy", "attention", "paused"] as const;
export type IntegrationHealth = (typeof INTEGRATION_HEALTH)[number];

export interface EvidenceMetadata {
  name: string;
  kind: string;
  source: string;
  addedAt: string;
}

export interface Control {
  id: string;
  key: string;
  title: string;
  description: string;
  category: string;
  frameworks: FrameworkKey[];
  owner: string;
  status: ControlStatus;
  evidenceLabel: string;
  updatedAt?: string;
}

export interface EvidenceTask {
  id: string;
  title: string;
  description: string;
  owner: string;
  dueDate: string;
  status: TaskStatus;
  priority: Priority;
  controlId: string;
  attachments: EvidenceMetadata[];
  updatedAt?: string;
}

export interface AuditorRequest {
  id: string;
  title: string;
  reviewer: string;
  dueDate: string;
  status: RequestStatus;
  note: string;
  controlId: string;
  updatedAt?: string;
}

export interface Vendor {
  id: string;
  name: string;
  category: string;
  owner: string;
  tier: VendorTier;
  status: VendorStatus;
  nextReview: string;
  updatedAt?: string;
}

export interface Risk {
  id: string;
  title: string;
  description: string;
  owner: string;
  likelihood: number;
  impact: number;
  status: RiskStatus;
  treatment: string;
  updatedAt?: string;
}

export interface Integration {
  id: string;
  name: string;
  category: string;
  health: IntegrationHealth;
  lastSync: string;
  detail: string;
}

export interface AuditEvent {
  id: string;
  actor: string;
  action: string;
  subject: string;
  detail: string;
  category: string;
  timestamp: string;
}

export interface WorkspaceSettings {
  id: string;
  companyName: string;
  workspaceName: string;
  trustCenterEnabled: boolean;
  trustCenterSlug: string;
  frameworkTargets: Record<FrameworkKey, string>;
}

export type ResourceName =
  | "controls"
  | "tasks"
  | "requests"
  | "vendors"
  | "risks"
  | "integrations"
  | "events";

export interface FrameworkReadiness {
  key: FrameworkKey;
  name: string;
  description: string;
  tint: string;
  target: string;
  ready: number;
  total: number;
  percent: number;
  needsAttention: number;
}

export function calculateFrameworkReadiness(
  controls: Control[],
  targets: Record<FrameworkKey, string> = {
    "SOC 2": "Aug 2026",
    "ISO 27001": "Oct 2026",
    GDPR: "Ongoing",
  },
): FrameworkReadiness[] {
  return FRAMEWORKS.map((framework) => {
    const applicable = controls.filter((control) =>
      control.frameworks.includes(framework.key),
    );
    const ready = applicable.filter((control) => control.status === "ready").length;
    return {
      ...framework,
      target: targets[framework.key] ?? framework.target,
      ready,
      total: applicable.length,
      percent: applicable.length ? Math.round((ready / applicable.length) * 100) : 0,
      needsAttention: applicable.filter(
        (control) => control.status === "needs_attention",
      ).length,
    };
  });
}
