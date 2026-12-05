import { model, models, Schema } from "mongoose";

const auditEventSchema = new Schema(
  {
    actor: { type: String, required: true },
    action: { type: String, required: true },
    subject: { type: String, required: true },
    detail: { type: String, required: true },
    category: { type: String, required: true },
    timestamp: { type: String, required: true },
  },
  { timestamps: false },
);

export const AuditEventModel =
  models.AuditEvent ?? model("AuditEvent", auditEventSchema);
