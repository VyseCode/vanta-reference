import assert from "node:assert/strict";
import mongoose from "mongoose";
import { chromium, type Page } from "playwright";
import { connectToDatabase } from "../src/lib/db";
import type {
  AuditorRequest,
  Control,
  EvidenceTask,
  Integration,
  Risk,
  WorkspaceSettings,
} from "../src/lib/domain";
import {
  AuditorRequestModel,
  ControlModel,
  EvidenceTaskModel,
  IntegrationModel,
  RiskModel,
  VendorModel,
  WorkspaceSettingsModel,
} from "../src/models";

const baseUrl = process.env.SMOKE_BASE_URL ?? "http://127.0.0.1:4029";
const smokeTaskTitle = "Browser smoke evidence task";
const smokeRequestTitle = "Browser smoke auditor request";
const smokeVendorName = "Browser Smoke Vendor";
const smokeRiskTitle = "Browser smoke illustrative risk";
const browserErrors: string[] = [];

type ApiResult<T> = { data: T; error?: string };

async function getData<T>(path: string): Promise<T> {
  const response = await fetch(`${baseUrl}${path}`);
  const payload = (await response.json()) as ApiResult<T>;
  assert.equal(response.status, 200, `GET ${path}: ${payload.error ?? response.statusText}`);
  return payload.data;
}

async function navigate(page: Page, name: string) {
  await page.locator(".sidebar-nav").getByRole("button").filter({ hasText: name }).first().click();
}

async function waitForToast(page: Page, message: string) {
  await page.locator(".toast-message").filter({ hasText: message }).waitFor({
    state: "visible",
    timeout: 10_000,
  });
}

async function openFirstModal(page: Page) {
  const modal = page.locator(".modal-card");
  await modal.waitFor({ state: "visible" });
  return modal;
}

async function cleanupSmokeRecords(
  original: {
    control?: Control;
    integration?: Integration;
    settings?: WorkspaceSettings;
  },
) {
  await connectToDatabase();
  await Promise.all([
    EvidenceTaskModel.deleteOne({ title: smokeTaskTitle }),
    AuditorRequestModel.deleteOne({ title: smokeRequestTitle }),
    VendorModel.deleteOne({ name: smokeVendorName }),
    RiskModel.deleteOne({ title: smokeRiskTitle }),
    original.control
      ? ControlModel.updateOne(
          { _id: original.control.id },
          {
            $set: {
              owner: original.control.owner,
              status: original.control.status,
            },
          },
        )
      : Promise.resolve(),
    original.integration
      ? IntegrationModel.updateOne(
          { _id: original.integration.id },
          {
            $set: {
              health: original.integration.health,
              lastSync: original.integration.lastSync,
            },
          },
        )
      : Promise.resolve(),
    original.settings
      ? WorkspaceSettingsModel.updateOne(
          { key: "workspace" },
          {
            $set: {
              companyName: original.settings.companyName,
              workspaceName: original.settings.workspaceName,
              trustCenterEnabled: original.settings.trustCenterEnabled,
              trustCenterSlug: original.settings.trustCenterSlug,
              frameworkTargets: original.settings.frameworkTargets,
            },
          },
        )
      : Promise.resolve(),
  ]);
}

async function main() {
  const original: {
    control?: Control;
    integration?: Integration;
    settings?: WorkspaceSettings;
  } = {};
  const browser = await chromium.launch({
    headless: true,
    executablePath: process.env.CHROME_BIN ?? "/usr/bin/google-chrome",
    args: ["--no-sandbox", "--disable-dev-shm-usage"],
  });

  try {
    const page = await browser.newPage({ viewport: { width: 1440, height: 1100 } });
    page.on("pageerror", (error) => browserErrors.push(error.message));
    page.on("console", (message) => {
      if (message.type() === "error") browserErrors.push(message.text());
    });

    await page.goto(baseUrl, { waitUntil: "networkidle" });
    await page.getByRole("heading", { name: "Readiness at a glance" }).waitFor();

    const viewChecks: [string, string][] = [
      ["Trust center", "Trust center details"],
      ["Controls", "Control library"],
      ["Evidence tasks", "Evidence tasks"],
      ["Auditor requests", "Auditor requests"],
      ["Risk register", "Risk register"],
      ["Vendors", "Vendor inventory"],
      ["Integrations", "Integrations"],
      ["Audit timeline", "Recent changes"],
    ];
    for (const [navName, heading] of viewChecks) {
      await navigate(page, navName);
      await page.getByRole("heading", { name: heading }).waitFor();
    }

    original.settings = await getData<WorkspaceSettings>("/api/settings");
    original.control = (await getData<Control[]>("/api/controls")).find(
      (control) => control.key === "AC-01",
    );
    original.integration = (await getData<Integration[]>("/api/integrations")).find(
      (integration) => integration.name === "Workforce",
    );
    assert.ok(original.control, "Seeded AC-01 control is present.");
    assert.ok(original.integration, "Seeded Workforce demo connector is present.");

    await navigate(page, "Controls");
    await page.getByLabel("Status for Quarterly access reviews").selectOption("in_progress");
    await waitForToast(page, "Control updated.");
    await page.getByLabel("Status for Quarterly access reviews").selectOption(original.control.status);
    await waitForToast(page, "Control updated.");

    await navigate(page, "Evidence tasks");
    await page.getByRole("button", { name: "New task" }).first().click();
    let modal = await openFirstModal(page);
    await modal.getByLabel("Task title").fill(smokeTaskTitle);
    await modal.getByLabel("Description").fill("Synthetic browser verification task.");
    await modal.getByLabel("Due date").fill("2026-12-22");
    await modal.getByLabel("Owner").selectOption("Avery Chen");
    await modal.getByLabel("Priority").selectOption("high");
    await modal.getByRole("button", { name: "Create task" }).click();
    await waitForToast(page, "Evidence task created.");

    await page.getByRole("button", { name: `Open ${smokeTaskTitle}` }).click();
    await page.getByRole("heading", { name: smokeTaskTitle }).waitFor();
    await page.getByLabel(`Assign owner for ${smokeTaskTitle}`).selectOption("Casey Brooks");
    await waitForToast(page, "Task updated.");
    await page.getByRole("button", { name: "Add evidence metadata" }).click();
    modal = await openFirstModal(page);
    await modal.getByLabel("Evidence reference title").fill("Quarterly review summary");
    await modal.getByLabel("Reference type").fill("Report metadata");
    await modal.getByLabel("Source system or team").fill("Identity operations");
    await modal.getByRole("button", { name: "Save metadata" }).click();
    await waitForToast(page, "Evidence metadata saved.");
    await page.getByText("Quarterly review summary", { exact: true }).waitFor();
    await page.getByRole("button", { name: "Mark complete" }).click();
    await waitForToast(page, "Task marked complete.");
    const taskData = await getData<EvidenceTask[]>("/api/tasks");
    const createdTask = taskData.find((task) => task.title === smokeTaskTitle);
    assert.equal(createdTask?.status, "complete");
    assert.equal(createdTask?.owner, "Casey Brooks");
    assert.equal(createdTask?.attachments[0]?.name, "Quarterly review summary");
    await page.reload({ waitUntil: "networkidle" });
    await navigate(page, "Evidence tasks");
    await page.getByRole("button", { name: `Reopen ${smokeTaskTitle}` }).waitFor();

    await navigate(page, "Auditor requests");
    await page.getByRole("button", { name: "New request" }).first().click();
    modal = await openFirstModal(page);
    await modal.getByLabel("Request title").fill(smokeRequestTitle);
    await modal.getByLabel("Reviewer").fill("Demo Reviewer");
    await modal.getByLabel("Due date").fill("2026-12-23");
    await modal.getByRole("button", { name: "Create request" }).click();
    await waitForToast(page, "Auditor request added.");
    await page.getByRole("row").filter({ hasText: smokeRequestTitle }).getByRole("button", { name: "Start review" }).click();
    await waitForToast(page, "Request moved to review.");
    await page.getByRole("row").filter({ hasText: smokeRequestTitle }).getByRole("button", { name: "Record response" }).click();
    modal = await openFirstModal(page);
    await modal.getByLabel("Response note").fill("Illustrative response retained locally for smoke verification.");
    await modal.getByRole("button", { name: "Save demo response" }).click();
    await waitForToast(page, "Demo response saved.");
    await page.reload({ waitUntil: "networkidle" });
    const requestData = await getData<AuditorRequest[]>("/api/requests");
    assert.equal(requestData.find((request) => request.title === smokeRequestTitle)?.status, "answered");

    await navigate(page, "Vendors");
    await page.getByRole("button", { name: "Add vendor" }).first().click();
    modal = await openFirstModal(page);
    await modal.getByLabel("Vendor name").fill(smokeVendorName);
    await modal.getByLabel("Category").fill("Synthetic testing");
    await modal.getByLabel("Next review").fill("2027-01-30");
    await modal.getByRole("button", { name: "Add vendor" }).click();
    await waitForToast(page, "Vendor added to the inventory.");
    let vendorRow = page.getByRole("row").filter({ hasText: smokeVendorName });
    await vendorRow.waitFor({ state: "visible" });
    await vendorRow.getByRole("button", { name: "Edit" }).click();
    modal = await openFirstModal(page);
    await modal.getByLabel("Category").fill("Synthetic workflow test");
    await modal.getByRole("button", { name: "Save changes" }).click();
    await waitForToast(page, "Vendor details updated.");
    vendorRow = page.getByRole("row").filter({ hasText: smokeVendorName });
    await vendorRow.getByText("Synthetic workflow test").waitFor();
    await vendorRow.getByRole("button", { name: "Remove" }).click();
    modal = await openFirstModal(page);
    await modal.getByRole("button", { name: "Remove vendor" }).click();
    await waitForToast(page, "Vendor removed.");
    await vendorRow.waitFor({ state: "detached" });

    await navigate(page, "Risk register");
    await page.getByRole("button", { name: "Add risk" }).first().click();
    modal = await openFirstModal(page);
    await modal.getByLabel("Risk title").fill(smokeRiskTitle);
    await modal.getByLabel("Description").fill("Fictional browser verification risk.");
    await modal.getByLabel("Owner").selectOption("Sam Rivera");
    await modal.getByLabel("Likelihood (1–5)").selectOption("3");
    await modal.getByLabel("Impact (1–5)").selectOption("4");
    await modal.getByLabel("Initial treatment (optional)").fill("Review a synthetic mitigation step.");
    await modal.getByRole("button", { name: "Add risk" }).click();
    await waitForToast(page, "Risk added to the register.");
    let riskCard = page.locator(".risk-card").filter({ hasText: smokeRiskTitle });
    await riskCard.getByRole("button", { name: "Start mitigation" }).click();
    await waitForToast(page, "Risk updated.");
    riskCard = page.locator(".risk-card").filter({ hasText: smokeRiskTitle });
    await riskCard.getByRole("button", { name: "Mark mitigated" }).click();
    await waitForToast(page, "Risk marked mitigated.");
    await page.reload({ waitUntil: "networkidle" });
    await navigate(page, "Risk register");
    riskCard = page.locator(".risk-card").filter({ hasText: smokeRiskTitle });
    await riskCard.getByText("Mitigated", { exact: true }).waitFor();
    const riskData = await getData<Risk[]>("/api/risks");
    assert.equal(riskData.find((risk) => risk.title === smokeRiskTitle)?.status, "mitigated");

    await navigate(page, "Integrations");
    const workforceCard = page.locator(".integration-card").filter({ hasText: "Workforce" });
    await workforceCard.getByRole("button", { name: "Run demo check" }).click();
    await waitForToast(page, "Demo integration status refreshed. No service was contacted.");
    const updatedWorkforce = page.locator(".integration-card").filter({ hasText: "Workforce" });
    await updatedWorkforce.getByRole("button", { name: "Pause" }).click();
    await waitForToast(page, "Demo connector paused.");
    const pausedWorkforce = page.locator(".integration-card").filter({ hasText: "Workforce" });
    await pausedWorkforce.getByRole("button", { name: "Resume" }).click();
    await waitForToast(page, "Demo connector resumed.");
    assert.equal((await getData<Integration[]>("/api/integrations")).find((item) => item.name === "Workforce")?.health, "healthy");

    await navigate(page, "Trust center");
    await page.getByLabel("Company name").fill("Northstar Labs Browser Smoke");
    await page.getByLabel("Workspace name").fill("Smoke Verification Workspace");
    await page.getByLabel("Preview slug").fill("northstar-labs-smoke");
    await page.getByRole("button", { name: "Save profile" }).click();
    await waitForToast(page, "Trust center settings saved.");
    await page.reload({ waitUntil: "networkidle" });
    assert.equal((await getData<WorkspaceSettings>("/api/settings")).trustCenterSlug, "northstar-labs-smoke");
    await page.goto(`${baseUrl}/trust/northstar-labs-smoke`, { waitUntil: "networkidle" });
    await page.getByRole("heading", { name: "Trust is built in the details." }).waitFor();

    assert.deepEqual(browserErrors, [], `Browser runtime errors:\n${browserErrors.join("\n")}`);
    console.log("BROWSER_SMOKE_OK");
    console.log("Views: overview, trust center, controls, tasks, auditor requests, risks, vendors, integrations, audit timeline");
    console.log("Workflows: control edit/restore, task create/reassign + metadata + completion + reload, auditor response + reload, vendor create/edit/delete, risk create/mitigate + reload, integration check/pause/resume, trust profile + preview route");
  } finally {
    await browser.close();
    try {
      await cleanupSmokeRecords(original);
      await mongoose.disconnect();
    } catch (error) {
      console.error("Targeted browser-smoke cleanup failed:", error);
      await mongoose.disconnect();
      throw error;
    }
  }
}

main().catch((error: unknown) => {
  console.error(error);
  process.exitCode = 1;
});
