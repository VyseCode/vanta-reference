import type { FrameworkKey } from "./domain";

const id = (suffix: string) => `66a0000000000000000000${suffix}`;
const controlId = (suffix: string) => id(`0${suffix}`);

export const seedControls = [
  {
    _id: controlId("1"),
    key: "AC-01",
    title: "Quarterly access reviews",
    description:
      "Review workforce and privileged access for critical systems each quarter.",
    category: "Access control",
    frameworks: ["SOC 2", "ISO 27001"] satisfies FrameworkKey[],
    owner: "Jordan Ellis",
    status: "ready",
    evidenceLabel: "Access review export",
  },
  {
    _id: controlId("2"),
    key: "AC-02",
    title: "Single sign-on enforcement",
    description:
      "Require SSO and multi-factor authentication for company-managed applications.",
    category: "Identity",
    frameworks: ["SOC 2", "ISO 27001"] satisfies FrameworkKey[],
    owner: "Avery Chen",
    status: "in_progress",
    evidenceLabel: "Identity provider configuration",
  },
  {
    _id: controlId("3"),
    key: "EP-01",
    title: "Managed endpoint protection",
    description:
      "Maintain endpoint protection and device posture monitoring on managed devices.",
    category: "Endpoint security",
    frameworks: ["SOC 2", "ISO 27001"] satisfies FrameworkKey[],
    owner: "Sam Rivera",
    status: "ready",
    evidenceLabel: "Device coverage summary",
  },
  {
    _id: controlId("4"),
    key: "DP-03",
    title: "Data retention and deletion",
    description:
      "Define retention periods and verify deletion workflows for customer data.",
    category: "Data privacy",
    frameworks: ["GDPR", "ISO 27001"] satisfies FrameworkKey[],
    owner: "Morgan Patel",
    status: "needs_attention",
    evidenceLabel: "Retention schedule",
  },
  {
    _id: controlId("5"),
    key: "HR-02",
    title: "Security awareness training",
    description:
      "Provide role-appropriate security training and track completion.",
    category: "People",
    frameworks: ["SOC 2", "ISO 27001", "GDPR"] satisfies FrameworkKey[],
    owner: "Casey Brooks",
    status: "ready",
    evidenceLabel: "Training completion summary",
  },
  {
    _id: controlId("6"),
    key: "IR-01",
    title: "Incident response readiness",
    description:
      "Maintain a response plan and exercise escalation paths with the team.",
    category: "Security operations",
    frameworks: ["SOC 2", "ISO 27001", "GDPR"] satisfies FrameworkKey[],
    owner: "Jordan Ellis",
    status: "in_progress",
    evidenceLabel: "Tabletop exercise notes",
  },
  {
    _id: controlId("7"),
    key: "VR-01",
    title: "Third-party risk reviews",
    description:
      "Assess vendors based on data access, business criticality, and review cadence.",
    category: "Vendor management",
    frameworks: ["SOC 2", "GDPR"] satisfies FrameworkKey[],
    owner: "Taylor Kim",
    status: "not_started",
    evidenceLabel: "Vendor review record",
  },
  {
    _id: controlId("8"),
    key: "DP-01",
    title: "Encryption at rest",
    description:
      "Use documented encryption controls for production data stores.",
    category: "Data protection",
    frameworks: ["SOC 2", "ISO 27001", "GDPR"] satisfies FrameworkKey[],
    owner: "Avery Chen",
    status: "ready",
    evidenceLabel: "Storage configuration summary",
  },
];

export const seedTasks = [
  {
    _id: id("21"),
    title: "Collect current access review summary",
    description:
      "Add a metadata record for the latest quarterly access review. Do not attach real evidence.",
    owner: "Jordan Ellis",
    dueDate: "2026-12-10",
    status: "in_progress",
    priority: "high",
    controlId: controlId("1"),
    attachments: [
      {
        name: "Q4 access review summary",
        kind: "Report metadata",
        source: "Identity operations",
        addedAt: "2026-12-02",
      },
    ],
  },
  {
    _id: id("22"),
    title: "Confirm SSO coverage for core apps",
    description:
      "Record the demo coverage check for the six applications in scope.",
    owner: "Avery Chen",
    dueDate: "2026-12-12",
    status: "open",
    priority: "high",
    controlId: controlId("2"),
    attachments: [],
  },
  {
    _id: id("23"),
    title: "Review data retention schedule",
    description:
      "Confirm owners and retention periods for the fictional product datasets.",
    owner: "Morgan Patel",
    dueDate: "2026-12-15",
    status: "open",
    priority: "medium",
    controlId: controlId("4"),
    attachments: [],
  },
  {
    _id: id("24"),
    title: "Schedule incident response tabletop",
    description:
      "Add the planned tabletop exercise as a metadata-only evidence record.",
    owner: "Jordan Ellis",
    dueDate: "2026-12-18",
    status: "open",
    priority: "medium",
    controlId: controlId("6"),
    attachments: [],
  },
];

export const seedRequests = [
  {
    _id: id("31"),
    title: "Provide latest access review cadence",
    reviewer: "Priya Nair",
    dueDate: "2026-12-12",
    status: "open",
    note: "",
    controlId: controlId("1"),
  },
  {
    _id: id("32"),
    title: "Describe incident escalation workflow",
    reviewer: "Elliot Gray",
    dueDate: "2026-12-16",
    status: "in_review",
    note: "Draft response prepared for internal review.",
    controlId: controlId("6"),
  },
  {
    _id: id("33"),
    title: "Summarize data retention approach",
    reviewer: "Priya Nair",
    dueDate: "2026-12-20",
    status: "answered",
    note: "Illustrative summary recorded for this local demo.",
    controlId: controlId("4"),
  },
];

export const seedVendors = [
  {
    _id: id("41"),
    name: "Northwind Cloud",
    category: "Cloud infrastructure",
    owner: "Avery Chen",
    tier: "critical",
    status: "active",
    nextReview: "2027-01-15",
  },
  {
    _id: id("42"),
    name: "Juniper Analytics",
    category: "Product analytics",
    owner: "Taylor Kim",
    tier: "high",
    status: "under_review",
    nextReview: "2026-12-18",
  },
  {
    _id: id("43"),
    name: "Commonroom Mail",
    category: "Communications",
    owner: "Casey Brooks",
    tier: "medium",
    status: "active",
    nextReview: "2027-02-01",
  },
  {
    _id: id("44"),
    name: "Arcwell Sign",
    category: "Identity",
    owner: "Jordan Ellis",
    tier: "high",
    status: "active",
    nextReview: "2027-01-08",
  },
  {
    _id: id("45"),
    name: "Pinecone Support",
    category: "Customer support",
    owner: "Morgan Patel",
    tier: "low",
    status: "inactive",
    nextReview: "2027-03-10",
  },
];

export const seedRisks = [
  {
    _id: id("51"),
    title: "Long-lived OAuth token in internal tool",
    description:
      "A fictional internal workflow may retain a service token longer than the preferred rotation window.",
    owner: "Sam Rivera",
    likelihood: 3,
    impact: 4,
    status: "mitigating",
    treatment: "Shorten token lifetime and document quarterly rotation checks.",
  },
  {
    _id: id("52"),
    title: "Stale privileged account review",
    description:
      "A demo system has not yet been included in the latest privileged access review.",
    owner: "Jordan Ellis",
    likelihood: 2,
    impact: 5,
    status: "open",
    treatment: "",
  },
  {
    _id: id("53"),
    title: "Subprocessor access inventory gap",
    description:
      "The fictional vendor inventory needs a clearer record of support access scope.",
    owner: "Taylor Kim",
    likelihood: 3,
    impact: 3,
    status: "open",
    treatment: "",
  },
  {
    _id: id("54"),
    title: "Backup restoration test coverage",
    description:
      "A tabletop identified a need to record a second recovery scenario.",
    owner: "Avery Chen",
    likelihood: 2,
    impact: 4,
    status: "mitigated",
    treatment: "Documented the recovery scenario in the fictional runbook.",
  },
];

export const seedIntegrations = [
  {
    _id: id("61"),
    name: "Workforce",
    category: "Identity",
    health: "healthy",
    lastSync: "2026-12-05T15:15:00.000Z",
    detail: "Synthetic user and group sync status.",
  },
  {
    _id: id("62"),
    name: "Cloud environment",
    category: "Infrastructure",
    health: "healthy",
    lastSync: "2026-12-05T14:42:00.000Z",
    detail: "Demo asset inventory check only.",
  },
  {
    _id: id("63"),
    name: "Device management",
    category: "Endpoint security",
    health: "attention",
    lastSync: "2026-12-04T20:10:00.000Z",
    detail: "Illustrative connector requires a demo recheck.",
  },
  {
    _id: id("64"),
    name: "Learning platform",
    category: "People",
    health: "healthy",
    lastSync: "2026-12-05T13:30:00.000Z",
    detail: "Synthetic training completion status.",
  },
  {
    _id: id("65"),
    name: "Source control",
    category: "Engineering",
    health: "paused",
    lastSync: "2026-12-02T18:00:00.000Z",
    detail: "Demo connector paused; no service is connected.",
  },
];

export const seedEvents = [
  {
    _id: id("71"),
    actor: "Jordan Ellis",
    action: "updated",
    subject: "Quarterly access reviews",
    detail: "Owner confirmed and review summary metadata added.",
    category: "control",
    timestamp: "2026-12-05T15:12:00.000Z",
  },
  {
    _id: id("72"),
    actor: "Avery Chen",
    action: "completed",
    subject: "Managed endpoint protection",
    detail: "Illustrative control marked ready for the demo workspace.",
    category: "control",
    timestamp: "2026-12-05T14:30:00.000Z",
  },
  {
    _id: id("73"),
    actor: "Casey Brooks",
    action: "answered",
    subject: "Summarize data retention approach",
    detail: "A fictional response note was recorded.",
    category: "request",
    timestamp: "2026-12-04T17:05:00.000Z",
  },
  {
    _id: id("74"),
    actor: "Taylor Kim",
    action: "added",
    subject: "Juniper Analytics",
    detail: "Vendor record added to the illustrative inventory.",
    category: "vendor",
    timestamp: "2026-12-04T12:40:00.000Z",
  },
  {
    _id: id("75"),
    actor: "Sam Rivera",
    action: "mitigating",
    subject: "Long-lived OAuth token in internal tool",
    detail: "Rotation steps added to a synthetic risk record.",
    category: "risk",
    timestamp: "2026-12-03T19:24:00.000Z",
  },
  {
    _id: id("76"),
    actor: "Avery Chen",
    action: "checked",
    subject: "Cloud environment",
    detail: "Demo connector health refreshed.",
    category: "integration",
    timestamp: "2026-12-03T15:51:00.000Z",
  },
  {
    _id: id("77"),
    actor: "Morgan Patel",
    action: "created",
    subject: "Review data retention schedule",
    detail: "Evidence task added to the demo queue.",
    category: "task",
    timestamp: "2026-12-02T16:08:00.000Z",
  },
];

export const seedSettings = {
  _id: id("80"),
  key: "workspace",
  companyName: "Northstar Labs",
  workspaceName: "Security & Trust",
  trustCenterEnabled: true,
  trustCenterSlug: "northstar-labs",
  frameworkTargets: {
    "SOC 2": "Aug 2026",
    "ISO 27001": "Oct 2026",
    GDPR: "Ongoing",
  },
};
