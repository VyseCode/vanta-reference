import { model, models, Schema } from "mongoose";
import { CONTROL_STATUSES } from "@/lib/domain";

const controlSchema = new Schema(
  {
    key: { type: String, required: true, unique: true, trim: true },
    title: { type: String, required: true, trim: true },
    description: { type: String, required: true, trim: true },
    category: { type: String, required: true },
    frameworks: { type: [String], required: true, default: [] },
    owner: { type: String, required: true },
    status: { type: String, enum: CONTROL_STATUSES, required: true },
    evidenceLabel: { type: String, required: true },
  },
  { timestamps: true },
);

export const ControlModel =
  models.Control ?? model("Control", controlSchema);
