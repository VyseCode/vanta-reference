import { model, models, Schema } from "mongoose";
import { PRIORITIES, TASK_STATUSES } from "@/lib/domain";

const evidenceMetadataSchema = new Schema(
  {
    name: { type: String, required: true },
    kind: { type: String, required: true },
    source: { type: String, required: true },
    addedAt: { type: String, required: true },
  },
  { _id: false },
);

const evidenceTaskSchema = new Schema(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, required: true },
    owner: { type: String, required: true },
    dueDate: { type: String, required: true },
    status: { type: String, enum: TASK_STATUSES, required: true },
    priority: { type: String, enum: PRIORITIES, required: true },
    controlId: { type: Schema.Types.ObjectId, required: true },
    attachments: { type: [evidenceMetadataSchema], default: [] },
  },
  { timestamps: true },
);

export const EvidenceTaskModel =
  models.EvidenceTask ?? model("EvidenceTask", evidenceTaskSchema);
