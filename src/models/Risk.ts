import { model, models, Schema } from "mongoose";
import { RISK_STATUSES } from "@/lib/domain";

const riskSchema = new Schema(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, required: true },
    owner: { type: String, required: true },
    likelihood: { type: Number, min: 1, max: 5, required: true },
    impact: { type: Number, min: 1, max: 5, required: true },
    status: { type: String, enum: RISK_STATUSES, required: true },
    treatment: { type: String, default: "" },
  },
  { timestamps: true },
);

export const RiskModel = models.Risk ?? model("Risk", riskSchema);
