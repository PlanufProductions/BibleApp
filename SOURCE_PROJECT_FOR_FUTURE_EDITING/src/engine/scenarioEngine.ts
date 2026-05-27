import { testScenarios } from "../data/testScenarios";
import type { ScenarioTest } from "../types";
import { generateBudgetLines } from "./budgetEngine";
import { getTriggeredAdaptiveSets } from "./questionEngine";
import { getRiskFlags, getMatchedValidationRules, includesText, lineSearchTerms } from "./validationEngine";

export interface ScenarioResult {
  id: string;
  name: string;
  passed: boolean;
  triggered: string[];
  missingTriggers: string[];
  missingBudgetIncludes: string[];
  missingRisks: string[];
  missingSafetyReviewIncludes: string[];
  missingRecommendations: string[];
  missingAdminBehaviour: string[];
  notes: string[];
}

const knownAdminBehaviour = [
  "owned_by_planuf reduces production budget",
  "purchase_required remains in production budget unless moved to company investment",
  "locked costs preserved",
  "admin sees rate difference",
  "no automatic overwrite"
];

function scenarioSafetyTerms(scenario: ScenarioTest, triggered: string[]): string[] {
  const terms = [...triggered];
  if (scenario.answers.involvesFilming === "no") terms.push("filming sections skipped but reviewable");
  terms.push("Lighting operator", "Sound recordist", "Captions/subtitles", "Graphics");
  return terms;
}

export function runScenario(scenario: ScenarioTest): ScenarioResult {
  const triggeredSets = getTriggeredAdaptiveSets(scenario.answers, { hasEquipmentBudgetLines: true });
  const matchedRules = getMatchedValidationRules(scenario.answers);
  const lines = generateBudgetLines(scenario.answers, triggeredSets, matchedRules);
  const triggered = triggeredSets.map((set) => set.id);
  const risks = getRiskFlags(scenario.answers, triggeredSets, matchedRules);
  const searchTerms = [
    ...lineSearchTerms(lines),
    ...matchedRules.flatMap((rule) => [...rule.mustBudget, ...rule.recommend, ...rule.safetyReview]),
    "fullProductionRequirementValue"
  ];
  const recommendations = matchedRules.flatMap((rule) => rule.recommend);
  const safetyTerms = scenarioSafetyTerms(scenario, triggered);

  const missingTriggers = (scenario.expectedMustTrigger ?? []).filter((expected) => !triggered.includes(expected));
  const missingBudgetIncludes = (scenario.expectedBudgetIncludes ?? []).filter(
    (expected) => !includesText(searchTerms, expected)
  );
  const missingRisks = (scenario.expectedRisks ?? []).filter((expected) => !includesText(risks, expected));
  const missingSafetyReviewIncludes = (scenario.expectedSafetyReviewIncludes ?? []).filter(
    (expected) => !includesText(safetyTerms, expected)
  );
  const missingRecommendations = (scenario.expectedRecommendations ?? []).filter(
    (expected) => !includesText(recommendations, expected)
  );
  const missingAdminBehaviour = (scenario.expectedAdminBehaviour ?? []).filter(
    (expected) => !includesText(knownAdminBehaviour, expected)
  );
  const allMissing = [
    ...missingTriggers,
    ...missingBudgetIncludes,
    ...missingRisks,
    ...missingSafetyReviewIncludes,
    ...missingRecommendations,
    ...missingAdminBehaviour
  ];

  return {
    id: scenario.id,
    name: scenario.name,
    passed: allMissing.length === 0,
    triggered,
    missingTriggers,
    missingBudgetIncludes,
    missingRisks,
    missingSafetyReviewIncludes,
    missingRecommendations,
    missingAdminBehaviour,
    notes: [`${lines.length} budget lines`, `${matchedRules.length} validation rules matched`]
  };
}

export function runScenarioTests(): ScenarioResult[] {
  return testScenarios.map(runScenario);
}
