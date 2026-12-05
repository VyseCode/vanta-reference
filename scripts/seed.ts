import mongoose, { Types } from "mongoose";
import { connectToDatabase } from "../src/lib/db";
import {
  AuditorRequestModel,
  AuditEventModel,
  ControlModel,
  EvidenceTaskModel,
  IntegrationModel,
  RiskModel,
  VendorModel,
  WorkspaceSettingsModel,
} from "../src/models";
import {
  seedControls,
  seedEvents,
  seedIntegrations,
  seedRequests,
  seedRisks,
  seedSettings,
  seedTasks,
  seedVendors,
} from "../src/lib/seed-data";

type SeedRow = { _id: string } & Record<string, unknown>;

async function upsertRows(collectionName: string, rows: SeedRow[]) {
  for (const row of rows) {
    const { _id, ...fields } = row;
    const objectId = new Types.ObjectId(_id);
    await mongoose.connection.collection(collectionName).updateOne(
      { _id: objectId },
      { $setOnInsert: { _id: objectId, ...fields } },
      { upsert: true },
    );
  }
}

async function main() {
  await connectToDatabase();

  await Promise.all([
    upsertRows(ControlModel.collection.name, seedControls),
    upsertRows(EvidenceTaskModel.collection.name, seedTasks),
    upsertRows(AuditorRequestModel.collection.name, seedRequests),
    upsertRows(VendorModel.collection.name, seedVendors),
    upsertRows(RiskModel.collection.name, seedRisks),
    upsertRows(IntegrationModel.collection.name, seedIntegrations),
    upsertRows(AuditEventModel.collection.name, seedEvents),
    upsertRows(WorkspaceSettingsModel.collection.name, [seedSettings]),
  ]);

  const [controls, tasks, requests, vendors, risks, integrations, events] =
    await Promise.all([
      ControlModel.countDocuments(),
      EvidenceTaskModel.countDocuments(),
      AuditorRequestModel.countDocuments(),
      VendorModel.countDocuments(),
      RiskModel.countDocuments(),
      IntegrationModel.countDocuments(),
      AuditEventModel.countDocuments(),
    ]);

  console.log(
    JSON.stringify({
      database: mongoose.connection.name,
      operation: "upsert-only",
      counts: {
        controls,
        tasks,
        requests,
        vendors,
        risks,
        integrations,
        events,
        settings: await WorkspaceSettingsModel.countDocuments(),
      },
    }),
  );
}

main()
  .catch((error: unknown) => {
    console.error("Seed failed:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await mongoose.disconnect();
  });
