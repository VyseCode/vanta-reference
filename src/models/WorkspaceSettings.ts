import { model, models, Schema } from "mongoose";

const workspaceSettingsSchema = new Schema(
  {
    key: { type: String, required: true, unique: true, default: "workspace" },
    companyName: { type: String, required: true },
    workspaceName: { type: String, required: true },
    trustCenterEnabled: { type: Boolean, required: true, default: true },
    trustCenterSlug: { type: String, required: true },
    frameworkTargets: {
      "SOC 2": { type: String, required: true },
      "ISO 27001": { type: String, required: true },
      GDPR: { type: String, required: true },
    },
  },
  { timestamps: true },
);

export const WorkspaceSettingsModel =
  models.WorkspaceSettings ??
  model("WorkspaceSettings", workspaceSettingsSchema);
