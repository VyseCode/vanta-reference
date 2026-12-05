import { Types, type Model } from "mongoose";
import type { ResourceName } from "./domain";
import { connectToDatabase } from "./db";
import { createSchemas, settingsUpdateSchema, updateSchemas } from "./schemas";
import {
  AuditorRequestModel,
  AuditEventModel,
  ControlModel,
  EvidenceTaskModel,
  IntegrationModel,
  RiskModel,
  VendorModel,
  WorkspaceSettingsModel,
} from "@/models";

type PlainRecord = Record<string, unknown>;

export class ServiceError extends Error {
  constructor(
    message: string,
    public readonly status = 400,
  ) {
    super(message);
    this.name = "ServiceError";
  }
}

const resourceModels: Record<ResourceName, Model<unknown>> = {
  controls: ControlModel as Model<unknown>,
  tasks: EvidenceTaskModel as Model<unknown>,
  requests: AuditorRequestModel as Model<unknown>,
  vendors: VendorModel as Model<unknown>,
  risks: RiskModel as Model<unknown>,
  integrations: IntegrationModel as Model<unknown>,
  events: AuditEventModel as Model<unknown>,
};

const labels: Record<ResourceName, string> = {
  controls: "control",
  tasks: "evidence task",
  requests: "auditor request",
  vendors: "vendor",
  risks: "risk",
  integrations: "integration",
  events: "audit event",
};

function isResourceName(value: string): value is ResourceName {
  return Object.hasOwn(resourceModels, value);
}

async function ensureControlReference(value: unknown) {
  if (typeof value !== "string" || !Types.ObjectId.isValid(value)) {
    throw new ServiceError("Choose a valid linked control.");
  }
  const found = await ControlModel.exists({ _id: value });
  if (!found) throw new ServiceError("Choose a control from this workspace.");
}

function normalize(value: unknown): unknown {
  if (value instanceof Types.ObjectId) return value.toString();
  if (value instanceof Date) return value.toISOString();
  if (Array.isArray(value)) return value.map(normalize);
  if (value && typeof value === "object") {
    const output: PlainRecord = {};
    for (const [key, nested] of Object.entries(value)) {
      if (key === "_id") output.id = normalize(nested);
      else if (key !== "__v") output[key] = normalize(nested);
    }
    return output;
  }
  return value;
}

function serialize(value: unknown): PlainRecord {
  const normalized = normalize(value);
  return normalized && typeof normalized === "object"
    ? (normalized as PlainRecord)
    : {};
}

export async function listRecords(resourceValue: string) {
  if (!isResourceName(resourceValue)) {
    throw new ServiceError("That workspace view is not available.", 404);
  }
  await connectToDatabase();
  const sortBy = resourceValue === "events" ? "timestamp" : "updatedAt";
  const rows = await resourceModels[resourceValue]
    .find()
    .sort({ [sortBy]: -1 })
    .limit(250)
    .lean();
  return rows.map(serialize);
}

export async function getRecord(resourceValue: string, id: string) {
  if (!isResourceName(resourceValue)) {
    throw new ServiceError("That workspace view is not available.", 404);
  }
  if (!Types.ObjectId.isValid(id)) {
    throw new ServiceError("This record could not be found.", 404);
  }
  await connectToDatabase();
  const record = await resourceModels[resourceValue].findById(id).lean();
  if (!record) throw new ServiceError("This record could not be found.", 404);
  return serialize(record);
}

async function logEvent(
  action: string,
  subject: string,
  detail: string,
  category: string,
) {
  await AuditEventModel.create({
    actor: "Jordan Ellis",
    action,
    subject,
    detail,
    category,
    timestamp: new Date().toISOString(),
  });
}

export async function createRecord(resourceValue: string, input: unknown) {
  if (!isResourceName(resourceValue) || !Object.hasOwn(createSchemas, resourceValue)) {
    throw new ServiceError("This record type cannot be created here.", 405);
  }
  await connectToDatabase();
  const schema = createSchemas[resourceValue as keyof typeof createSchemas];
  const parsed = schema.safeParse(input);
  if (!parsed.success) {
    throw new ServiceError(parsed.error.issues[0]?.message ?? "Check the form.");
  }
  if (
    (resourceValue === "tasks" || resourceValue === "requests") &&
    "controlId" in parsed.data
  ) {
    await ensureControlReference(parsed.data.controlId);
  }
  const record = await resourceModels[resourceValue].create(parsed.data);
  const row = serialize(record.toObject());
  const subject = String(row.title ?? row.name ?? row.key ?? "Workspace record");
  await logEvent(
    "created",
    subject,
    `Added a ${labels[resourceValue]} to the illustrative workspace.`,
    resourceValue === "tasks" ? "task" : resourceValue.slice(0, -1),
  );
  return row;
}

export async function updateRecord(
  resourceValue: string,
  id: string,
  input: unknown,
) {
  if (
    !isResourceName(resourceValue) ||
    !Object.hasOwn(updateSchemas, resourceValue) ||
    resourceValue === "events"
  ) {
    throw new ServiceError("This record cannot be edited here.", 405);
  }
  if (!Types.ObjectId.isValid(id)) {
    throw new ServiceError("This record could not be found.", 404);
  }
  await connectToDatabase();
  const schema = updateSchemas[resourceValue as keyof typeof updateSchemas];
  const parsed = schema.safeParse(input);
  if (!parsed.success) {
    throw new ServiceError(parsed.error.issues[0]?.message ?? "Check the form.");
  }
  if (Object.keys(parsed.data).length === 0) {
    throw new ServiceError("Choose at least one change.");
  }
  if (
    (resourceValue === "tasks" || resourceValue === "requests") &&
    "controlId" in parsed.data &&
    parsed.data.controlId
  ) {
    await ensureControlReference(parsed.data.controlId);
  }
  const record = await resourceModels[resourceValue].findByIdAndUpdate(
    id,
    { $set: parsed.data },
    { new: true, runValidators: true },
  );
  if (!record) throw new ServiceError("This record could not be found.", 404);
  const row = serialize(record.toObject());
  const subject = String(row.title ?? row.name ?? row.key ?? "Workspace record");
  const action =
    "status" in parsed.data ? String(parsed.data.status) : "updated";
  await logEvent(
    action,
    subject,
    `Updated a ${labels[resourceValue]} in the illustrative workspace.`,
    resourceValue === "integrations" ? "integration" : resourceValue.slice(0, -1),
  );
  return row;
}

export async function deleteVendor(id: string) {
  if (!Types.ObjectId.isValid(id)) {
    throw new ServiceError("This vendor could not be found.", 404);
  }
  await connectToDatabase();
  const vendor = await VendorModel.findByIdAndDelete(id);
  if (!vendor) throw new ServiceError("This vendor could not be found.", 404);
  await logEvent(
    "removed",
    vendor.name,
    "Vendor record removed from the illustrative inventory.",
    "vendor",
  );
  return { id };
}

export async function getSettings() {
  await connectToDatabase();
  const settings = await WorkspaceSettingsModel.findOne({ key: "workspace" })
    .lean();
  if (!settings) {
    throw new ServiceError("Workspace settings have not been seeded.", 503);
  }
  return serialize(settings);
}

export async function updateSettings(input: unknown) {
  await connectToDatabase();
  const parsed = settingsUpdateSchema.safeParse(input);
  if (!parsed.success) {
    throw new ServiceError(parsed.error.issues[0]?.message ?? "Check the form.");
  }
  if (Object.keys(parsed.data).length === 0) {
    throw new ServiceError("Choose at least one setting to update.");
  }
  const settings = await WorkspaceSettingsModel.findOneAndUpdate(
    { key: "workspace" },
    { $set: parsed.data },
    { new: true, runValidators: true },
  ).lean();
  if (!settings) {
    throw new ServiceError("Workspace settings have not been seeded.", 503);
  }
  await logEvent(
    "updated",
    "Trust center settings",
    "Updated fictional workspace profile settings.",
    "settings",
  );
  return serialize(settings);
}

export async function refreshIntegration(id: string) {
  if (!Types.ObjectId.isValid(id)) {
    throw new ServiceError("This demo integration could not be found.", 404);
  }
  await connectToDatabase();
  const integration = await IntegrationModel.findById(id);
  if (!integration) {
    throw new ServiceError("This demo integration could not be found.", 404);
  }
  integration.lastSync = new Date().toISOString();
  if (integration.health !== "paused") integration.health = "healthy";
  await integration.save();
  const row = serialize(integration.toObject());
  await logEvent(
    "checked",
    integration.name,
    "Demo connector status refreshed; no service was contacted.",
    "integration",
  );
  return row;
}
