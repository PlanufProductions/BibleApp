import { flattenedSafetyReviewItems } from "../data/safetyReviewItems";
import { validationMatrix } from "../data/validationMatrix";
import type {
  AdaptiveQuestionSet,
  AnswerMap,
  BudgetLine,
  BudgetPlan,
  SafetyState,
  ValidationRule
} from "../types";
import { evaluateCondition } from "./questionEngine";

export interface SafetyReviewEntry {
  id: string;
  category: string;
  item: string;
  reason: string;
  state: SafetyState;
}

export function getMatchedValidationRules(answers: AnswerMap): ValidationRule[] {
  return validationMatrix.filter((rule) => evaluateCondition(rule.trigger, answers));
}

export function getRiskFlags(
  answers: AnswerMap,
  triggeredSets: AdaptiveQuestionSet[],
  matchedRules: ValidationRule[]
): string[] {
  const risks = new Set<string>();
  matchedRules.flatMap((rule) => rule.riskFlags).forEach((risk) => risks.add(risk));
  const setIds = new Set(triggeredSets.map((set) => set.id));
  const channel = String(answers.mainReleaseChannel ?? "");
  const marketing = String(answers.marketingClipStrategy ?? "");

  if (setIds.has("AQS-FILMING") && setIds.has("AQS-AUDIO") && setIds.has("AQS-LIGHTING")) {
    risks.add("role overload if one person assigned camera/audio/lighting");
  }
  if (channel.includes("YouTube")) {
    risks.add("flag if no caption plan");
    risks.add("flag if no thumbnail plan");
    if (answers.hasOnCameraPeople === "yes") risks.add("flag if no releases");
  }
  if (channel.includes("Patreon")) {
    risks.add("flag if paid content value is undefined");
    if (marketing.includes("Monetisation")) risks.add("flag if teaser lacks CTA");
  }
  if (answers.productionFormat === "Sketch/comedy video") {
    risks.add("flag if scripted content has no pre-production");
  }
  if (answers.productionFormat === "Documentary/interview") {
    risks.add("flag if contributors have no releases");
    risks.add("flag if archive assumed free");
  }
  if (answers.cameraSetup === "Live-switched multicam") {
    risks.add("high risk if no backup audio/video capture");
  }
  if (answers.cameraSetup === "Three or more cameras") {
    risks.add("role overload checks");
    risks.add("no data workflow risk");
  }

  return Array.from(risks);
}

export function getSafetyReviewEntries(
  answers: AnswerMap,
  triggeredSets: AdaptiveQuestionSet[],
  matchedRules: ValidationRule[],
  currentStates: Record<string, SafetyState> = {}
): SafetyReviewEntry[] {
  const highlighted = new Map<string, string>();

  triggeredSets.forEach((set) => {
    set.safetyFallback.forEach((item) => {
      highlighted.set(item.toLowerCase(), `Fallback from ${set.id}`);
    });
  });

  matchedRules.forEach((rule) => {
    rule.safetyReview.forEach((item) => {
      highlighted.set(item.toLowerCase(), `Validation rule ${rule.id}`);
    });
  });

  if (answers.involvesFilming === "no") {
    highlighted.set("camera operator", "filming sections skipped but reviewable");
    highlighted.set("director", "filming sections skipped but reviewable");
    highlighted.set("lighting kit", "filming sections skipped but reviewable");
  }

  return flattenedSafetyReviewItems.map(({ category, item }) => {
    const id = `${category}:${item}`;
    return {
      id,
      category,
      item,
      reason: highlighted.get(item.toLowerCase()) ?? "Skipped/unasked item for final safety-net review",
      state: currentStates[id] ?? "pending"
    };
  });
}

export function validateExport(budget: BudgetPlan): string[] {
  const reasons: string[] = [];
  const answers = budget.answers;

  if (!answers.productionTitle || !answers.productionFormat || !answers.episodeCount) {
    reasons.push("production identity complete");
  }
  if (!answers.mainReleaseChannel || !answers.marketingClipStrategy || !answers.requiredOutputVersions) {
    reasons.push("release plan complete");
  }
  if (!budget.roleChecksComplete) reasons.push("role overload checked");
  if (!budget.skippedReviewComplete) reasons.push("skipped review completed");
  if (!budget.equipmentReviewComplete) reasons.push("equipment reconciled or marked pending admin review");
  if (!budget.contingencyIncluded) reasons.push("contingency included or declined with warning");
  if (budget.budgetLines.length === 0) reasons.push("totals calculated");

  const triggeredAdaptiveIds = Object.keys(budget.adaptiveStates);
  const unresolvedAdaptive = triggeredAdaptiveIds.some((id) => budget.adaptiveStates[id] === "not_started");
  if (unresolvedAdaptive) {
    reasons.push("triggered Round 2 sections answered/declined/marked unsure");
  }

  return reasons;
}

export function includesText(haystack: string[], needle: string): boolean {
  const normalizedNeedle = normalizeForMatch(needle);
  return haystack.some((entry) => normalizeForMatch(entry).includes(normalizedNeedle));
}

export function normalizeForMatch(value: string): string {
  return value.toLowerCase().replace(/[^a-z0-9]+/g, "");
}

export function lineSearchTerms(lines: BudgetLine[]): string[] {
  return lines.flatMap((line) => [line.id, line.name, line.label, line.category]);
}
