import { model, models, Schema } from "mongoose";
import { VENDOR_STATUSES, VENDOR_TIERS } from "@/lib/domain";

const vendorSchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    category: { type: String, required: true },
    owner: { type: String, required: true },
    tier: { type: String, enum: VENDOR_TIERS, required: true },
    status: { type: String, enum: VENDOR_STATUSES, required: true },
    nextReview: { type: String, required: true },
  },
  { timestamps: true },
);

export const VendorModel = models.Vendor ?? model("Vendor", vendorSchema);
