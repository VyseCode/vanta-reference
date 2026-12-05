import { model, models, Schema } from "mongoose";
import { INTEGRATION_HEALTH } from "@/lib/domain";

const integrationSchema = new Schema(
  {
    name: { type: String, required: true, unique: true },
    category: { type: String, required: true },
    health: { type: String, enum: INTEGRATION_HEALTH, required: true },
    lastSync: { type: String, required: true },
    detail: { type: String, required: true },
  },
  { timestamps: true },
);

export const IntegrationModel =
  models.Integration ?? model("Integration", integrationSchema);
