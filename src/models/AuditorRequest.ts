import { model, models, Schema } from "mongoose";
import { REQUEST_STATUSES } from "@/lib/domain";

const auditorRequestSchema = new Schema(
  {
    title: { type: String, required: true, trim: true },
    reviewer: { type: String, required: true },
    dueDate: { type: String, required: true },
    status: { type: String, enum: REQUEST_STATUSES, required: true },
    note: { type: String, default: "" },
    controlId: { type: Schema.Types.ObjectId, required: true },
  },
  { timestamps: true },
);

export const AuditorRequestModel =
  models.AuditorRequest ?? model("AuditorRequest", auditorRequestSchema);
