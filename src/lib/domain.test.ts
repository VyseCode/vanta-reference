import assert from "node:assert/strict";
import test from "node:test";
import type { Control } from "./domain";
import { calculateFrameworkReadiness } from "./domain";
import {
  controlCreateSchema,
  evidenceMetadataSchema,
  riskCreateSchema,
  settingsUpdateSchema,
  taskCreateSchema,
} from "./schemas";

const controls: Control[] = [
  {
    id: "one",
    key: "AC-01",
    title: "Access reviews",
    description: "Review access.",
    category: "Identity",
    frameworks: ["SOC 2", "ISO 27001"],
    owner: "Jordan Ellis",
    status: "ready",
    evidenceLabel: "Review summary",
  },
  {
    id: "two",
    key: "DP-03",
    title: "Data retention",
    description: "Review retention.",
    category: "Privacy",
    frameworks: ["SOC 2"],
    owner: "Morgan Patel",
    status: "needs_attention",
    evidenceLabel: "Schedule",
  },
  {
    id: "three",
    key: "GD-01",
    title: "Privacy requests",
    description: "Track requests.",
    category: "Privacy",
    frameworks: ["GDPR"],
    owner: "Casey Brooks",
    status: "in_progress",
    evidenceLabel: "Request log metadata",
  },
];

test("framework readiness counts only applicable illustrative controls", () => {
  const [soc2, iso, gdpr] = calculateFrameworkReadiness(controls);
  assert.deepEqual(
    [soc2.ready, soc2.total, soc2.percent, soc2.needsAttention],
    [1, 2, 50, 1],
  );
  assert.deepEqual([iso.ready, iso.total, iso.percent], [1, 1, 100]);
  assert.deepEqual([gdpr.ready, gdpr.total, gdpr.percent], [0, 1, 0]);
});

test("frameworks without controls return zero readiness without division errors", () => {
  const frameworks = calculateFrameworkReadiness([]);
  assert.ok(frameworks.every((framework) => framework.percent === 0));
});

test("task validation requires a real date and linked control id", () => {
  const invalid = taskCreateSchema.safeParse({
    title: "Collect metadata",
    description: "Record the source.",
    owner: "Jordan Ellis",
    dueDate: "next week",
    priority: "medium",
    controlId: "not-an-id",
  });
  assert.equal(invalid.success, false);
});

test("evidence metadata accepts descriptive text but no file payload", () => {
  const parsed = evidenceMetadataSchema.safeParse({
    name: "Quarterly access review summary",
    kind: "Report metadata",
    source: "Identity operations",
    addedAt: "2026-12-05",
    file: "binary content is not a supported field",
  });
  assert.equal(parsed.success, true);
  if (parsed.success) assert.equal("file" in parsed.data, false);
});

test("risk scores are bounded to the illustrative 1–5 scale", () => {
  const result = riskCreateSchema.safeParse({
    title: "Example risk",
    description: "A synthetic risk record.",
    owner: "Jordan Ellis",
    likelihood: 6,
    impact: 3,
    status: "open",
    treatment: "",
  });
  assert.equal(result.success, false);
});

test("trust center slug accepts lowercase URL-safe values only", () => {
  assert.equal(settingsUpdateSchema.safeParse({ trustCenterSlug: "northstar-labs" }).success, true);
  assert.equal(settingsUpdateSchema.safeParse({ trustCenterSlug: "Northstar Labs" }).success, false);
});

test("control form validation rejects empty required fields", () => {
  assert.equal(
    controlCreateSchema.safeParse({
      key: "",
      title: "Access review",
      description: "Review access.",
      category: "Identity",
      frameworks: ["SOC 2"],
      owner: "Jordan Ellis",
      status: "ready",
      evidenceLabel: "Summary",
    }).success,
    false,
  );
});
