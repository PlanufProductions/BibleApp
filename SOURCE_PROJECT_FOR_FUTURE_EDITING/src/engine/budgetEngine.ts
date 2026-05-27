import { defaultRates, fallbackRate } from "../data/defaultRates";
import type {
  AdaptiveQuestionSet,
  AnswerMap,
  BudgetLine,
  BudgetPlan,
  ReconciliationStatus,
  ValidationRule
} from "../types";
import { calculateBudgetTotals, isBudgetLocked } from "./equipmentReconciliationEngine";

const equipmentNames = [
  "camera",
  "lens",
  "support",
  "media",
  "mic",
  "recorder",
  "battery",
  "lighting",
  "drive",
  "mixer",
  "switcher",
  "monitor",
  "cable"
];

function lineId(name: string, source: string): string {
  return `${source}-${name}`.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

function getLineDefinition(name: string) {
  return defaultRates[name] ?? {
    ...fallbackRate,
    label: name
      .replace(/([a-z])([A-Z])/g, "$1 $2")
      .replace(/\b\w/g, (letter) => letter.toUpperCase())
  };
}

function isEquipmentLine(name: string, definition: { category: string; isEquipment?: boolean }): boolean {
  if (definition.isEquipment || definition.category === "Equipment") return true;
  return equipmentNames.some((equipmentName) => name.toLowerCase().includes(equipmentName));
}

function addLine(
  lines: Map<string, BudgetLine>,
  name: string,
  source: string,
  quantity = 1,
  forcedStatus?: ReconciliationStatus
): void {
  const definition = getLineDefinition(name);
  const isEquipment = isEquipmentLine(name, definition);
  const id = lineId(name, source);
  if (lines.has(id)) return;
  lines.set(id, {
    id,
    source,
    name,
    label: definition.label,
    category: definition.category,
    quantity,
    unitCost: definition.unitCost,
    fullValue: definition.unitCost * quantity,
    isEquipment,
    reconciliationStatus: forcedStatus ?? (isEquipment ? "production_budget_required" : "production_budget_required")
  });
}

function addScenarioCoverageLines(lines: Map<string, BudgetLine>, answers: AnswerMap): void {
  const channel = String(answers.mainReleaseChannel ?? "");
  const format = String(answers.productionFormat ?? "");
  const cameraSetup = String(answers.cameraSetup ?? "");
  const audioSetup = String(answers.audioSetup ?? "");

  if (channel.includes("YouTube")) {
    addLine(lines, "captions", "release-channel");
    addLine(lines, "thumbnail", "release-channel");
    addLine(lines, "audioCleanup", "release-channel");
    addLine(lines, "metadata", "release-channel");
  }
  if (channel.includes("Patreon")) {
    addLine(lines, "patreonMaster", "release-channel");
    addLine(lines, "teaserClips", "release-channel");
    addLine(lines, "patreonCTA", "release-channel");
    addLine(lines, "thumbnail", "release-channel");
  }
  if (answers.hasOnCameraPeople === "yes") {
    addLine(lines, "releaseForms", "people");
    addLine(lines, "cast", "people");
  }
  if (cameraSetup === "Three or more cameras") {
    addLine(lines, "cameraOperators", "camera");
    addLine(lines, "mediaStorage", "camera");
    addLine(lines, "syncing", "camera");
    addLine(lines, "cameraBodies", "camera", 1, "purchase_required");
  }
  if (cameraSetup === "Live-switched multicam") {
    addLine(lines, "visionMixer", "live-switch", 1, "hire_required");
    addLine(lines, "backupCapture", "live-switch");
    addLine(lines, "storage", "live-switch");
    addLine(lines, "crew", "live-switch");
    addLine(lines, "travel", "live-switch");
    addLine(lines, "permissions", "live-switch");
  }
  if (audioSetup === "Multiple microphones") {
    addLine(lines, "soundRecordist", "audio");
  }
  if (audioSetup === "Radio/lavalier microphones") {
    addLine(lines, "mics", "audio", 1, "purchase_required");
  }
  if (audioSetup === "Live mixed audio") {
    addLine(lines, "liveAudio", "audio");
  }
  if (String(answers.lightingSetup ?? "").includes("lighting")) {
    addLine(lines, "lightingKit", "lighting", 1, "purchase_required");
  }
  if (format === "Sketch/comedy video") {
    ["script", "cast", "rehearsals", "props", "costume", "makeup", "soundDesign", "graphics"].forEach(
      (name) => addLine(lines, name, "sketch")
    );
  }
  if (format === "Documentary/interview") {
    ["research", "contributorReleases", "archiveClearanceIfUsed", "transcript", "captions"].forEach(
      (name) => addLine(lines, name, "documentary")
    );
  }
  if (answers.involvesFilming === "no") {
    ["sourceFootageRights", "editor", "music", "graphics", "captions", "deliverables"].forEach((name) =>
      addLine(lines, name, "post-only")
    );
  }
}

export function generateBudgetLines(
  answers: AnswerMap,
  triggeredSets: AdaptiveQuestionSet[],
  matchedRules: ValidationRule[],
  existingStatuses: Record<string, ReconciliationStatus> = {}
): BudgetLine[] {
  const lines = new Map<string, BudgetLine>();

  triggeredSets.forEach((set) => {
    set.createsBudgetLines.forEach((lineName) => addLine(lines, lineName, set.id));
  });

  matchedRules.forEach((rule) => {
    rule.mustBudget.forEach((lineName) => addLine(lines, lineName, rule.id));
  });

  addScenarioCoverageLines(lines, answers);

  return Array.from(lines.values()).map((line) => ({
    ...line,
    reconciliationStatus: existingStatuses[line.id] ?? line.reconciliationStatus
  }));
}

export function refreshBudgetFromRules(
  budget: BudgetPlan,
  triggeredSets: AdaptiveQuestionSet[],
  matchedRules: ValidationRule[],
  manualRateRefresh = false
): BudgetPlan {
  if (isBudgetLocked(budget.status) && budget.lockedSnapshot && !manualRateRefresh) {
    return {
      ...budget,
      budgetLines: budget.lockedSnapshot.lines
    };
  }

  const budgetLines = generateBudgetLines(
    budget.answers,
    triggeredSets,
    matchedRules,
    budget.equipmentReconciliation
  );
  return {
    ...budget,
    budgetLines,
    updatedAt: new Date().toISOString()
  };
}

export function getBudgetTotals(budget: BudgetPlan) {
  if (isBudgetLocked(budget.status) && budget.lockedSnapshot) {
    return budget.lockedSnapshot.totals;
  }
  return calculateBudgetTotals(budget.budgetLines, budget.contingencyIncluded);
}
