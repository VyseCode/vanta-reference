import { z } from "zod";
import {
  CONTROL_STATUSES,
  INTEGRATION_HEALTH,
  PRIORITIES,
  REQUEST_STATUSES,
  RISK_STATUSES,
  TASK_STATUSES,
  VENDOR_STATUSES,
  VENDOR_TIERS,
} from "./domain";

const frameworkKeySchema = z.enum(["SOC 2", "ISO 27001", "GDPR"]);
const requiredText = (max = 180) => z.string().trim().min(1).max(max);
const dateText = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Enter a valid date.");

export const controlCreateSchema = z.object({
  key: requiredText(40),
  title: requiredText(140),
  description: requiredText(420),
  category: requiredText(80),
  frameworks: z.array(frameworkKeySchema).min(1),
  owner: requiredText(100),
  status: z.enum(CONTROL_STATUSES),
  evidenceLabel: requiredText(100),
});
export const controlUpdateSchema = controlCreateSchema.partial();

export const evidenceMetadataSchema = z.object({
  name: requiredText(140),
  kind: requiredText(80),
  source: requiredText(120),
  addedAt: dateText,
});

export const taskCreateSchema = z.object({
  title: requiredText(140),
  description: requiredText(420),
  owner: requiredText(100),
  dueDate: dateText,
  status: z.enum(TASK_STATUSES).default("open"),
  priority: z.enum(PRIORITIES),
  controlId: z.string().min(1),
  attachments: z.array(evidenceMetadataSchema).default([]),
});
export const taskUpdateSchema = z.object({
  title: requiredText(140).optional(),
  description: requiredText(420).optional(),
  owner: requiredText(100).optional(),
  dueDate: dateText.optional(),
  status: z.enum(TASK_STATUSES).optional(),
  priority: z.enum(PRIORITIES).optional(),
  controlId: z.string().min(1).optional(),
  attachments: z.array(evidenceMetadataSchema).optional(),
});

export const requestCreateSchema = z.object({
  title: requiredText(180),
  reviewer: requiredText(100),
  dueDate: dateText,
  status: z.enum(REQUEST_STATUSES).default("open"),
  note: z.string().trim().max(600).default(""),
  controlId: z.string().min(1),
});
export const requestUpdateSchema = z.object({
  title: requiredText(180).optional(),
  reviewer: requiredText(100).optional(),
  dueDate: dateText.optional(),
  status: z.enum(REQUEST_STATUSES).optional(),
  note: z.string().trim().max(600).optional(),
  controlId: z.string().min(1).optional(),
});

export const vendorCreateSchema = z.object({
  name: requiredText(140),
  category: requiredText(90),
  owner: requiredText(100),
  tier: z.enum(VENDOR_TIERS),
  status: z.enum(VENDOR_STATUSES),
  nextReview: dateText,
});
export const vendorUpdateSchema = vendorCreateSchema.partial();

export const riskCreateSchema = z.object({
  title: requiredText(160),
  description: requiredText(500),
  owner: requiredText(100),
  likelihood: z.number().int().min(1).max(5),
  impact: z.number().int().min(1).max(5),
  status: z.enum(RISK_STATUSES).default("open"),
  treatment: z.string().trim().max(500).default(""),
});
export const riskUpdateSchema = z.object({
  title: requiredText(160).optional(),
  description: requiredText(500).optional(),
  owner: requiredText(100).optional(),
  likelihood: z.number().int().min(1).max(5).optional(),
  impact: z.number().int().min(1).max(5).optional(),
  status: z.enum(RISK_STATUSES).optional(),
  treatment: z.string().trim().max(500).optional(),
});

export const integrationUpdateSchema = z.object({
  health: z.enum(INTEGRATION_HEALTH).optional(),
  lastSync: z.string().min(1).optional(),
});

export const settingsUpdateSchema = z.object({
  companyName: requiredText(120).optional(),
  workspaceName: requiredText(120).optional(),
  trustCenterEnabled: z.boolean().optional(),
  trustCenterSlug: requiredText(80)
    .regex(/^[a-z0-9-]+$/)
    .optional(),
  frameworkTargets: z
    .object({
      "SOC 2": z.string().min(1),
      "ISO 27001": z.string().min(1),
      GDPR: z.string().min(1),
    })
    .partial()
    .optional(),
});

export const createSchemas = {
  controls: controlCreateSchema,
  tasks: taskCreateSchema,
  requests: requestCreateSchema,
  vendors: vendorCreateSchema,
  risks: riskCreateSchema,
} as const;

export const updateSchemas = {
  controls: controlUpdateSchema,
  tasks: taskUpdateSchema,
  requests: requestUpdateSchema,
  vendors: vendorUpdateSchema,
  risks: riskUpdateSchema,
  integrations: integrationUpdateSchema,
} as const;
