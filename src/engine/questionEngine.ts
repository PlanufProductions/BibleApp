import { adaptiveQuestionSets } from "../data/adaptiveQuestionSets";
import { roundOneSections } from "../data/roundOneQuestions";
import type {
  AdaptiveQuestionSet,
  AnswerMap,
  AnswerValue,
  RoundOneQuestion,
  RoundOneSection
} from "../types";

const socialChannels = [
  "TikTok",
  "Instagram Reels",
  "YouTube Shorts",
  "Instagram",
  "Social clips"
];

export function prettifyKey(key: string): string {
  return key
    .replace(/([a-z])([A-Z])/g, "$1 $2")
    .replace(/[_-]+/g, " ")
    .replace(/\b\w/g, (letter) => letter.toUpperCase());
}

export function makeId(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

export function asArray(value: AnswerValue): string[] {
  if (Array.isArray(value)) return value.map(String);
  if (value === null || value === undefined || value === "") return [];
  return [String(value)];
}

export function isValuePresent(value: AnswerValue): boolean {
  if (Array.isArray(value)) return value.length > 0;
  return value !== undefined && value !== null && value !== "";
}

export function isTruthyAnswer(value: AnswerValue): boolean {
  if (typeof value === "boolean") return value;
  if (typeof value === "number") return value > 0;
  const normalised = String(value ?? "").trim().toLowerCase();
  return ["yes", "true", "required", "selected", "needed", "planned"].includes(normalised);
}

export function deriveScale(episodeCount: AnswerValue): string {
  const count = Number(episodeCount);
  if (!Number.isFinite(count) || count <= 0) return "Data unknown";
  if (count === 1) return "Single production / standalone / pilot-style item";
  if (count >= 2 && count <= 4) return "Short run";
  return "Larger series-style production";
}

export function getRoundOneSection(sectionId?: string): RoundOneSection {
  return roundOneSections.find((section) => section.id === sectionId) ?? roundOneSections[0];
}

export function getNextRoundOneSection(sectionId: string): RoundOneSection | undefined {
  const index = roundOneSections.findIndex((section) => section.id === sectionId);
  return index >= 0 ? roundOneSections[index + 1] : undefined;
}

export function getPreviousRoundOneSection(sectionId: string): RoundOneSection | undefined {
  const index = roundOneSections.findIndex((section) => section.id === sectionId);
  return index > 0 ? roundOneSections[index - 1] : undefined;
}

export function isQuestionRequired(question: RoundOneQuestion, answers: AnswerMap): boolean {
  if (typeof question.required === "boolean") return question.required;
  if (typeof question.required === "string") return evaluateCondition(question.required, answers);
  if (typeof question.requiredIf === "string") return evaluateCondition(question.requiredIf, answers);
  return false;
}

export function isRoundOneSectionComplete(section: RoundOneSection, answers: AnswerMap): boolean {
  return section.questions.every((question) => {
    if (!isQuestionRequired(question, answers)) return true;
    return isValuePresent(answers[question.id]);
  });
}

export function getRoundOneCompletion(answers: AnswerMap): { answered: number; total: number } {
  const requiredQuestions = roundOneSections.flatMap((section) =>
    section.questions.filter((question) => isQuestionRequired(question, answers))
  );
  return {
    total: requiredQuestions.length,
    answered: requiredQuestions.filter((question) => isValuePresent(answers[question.id])).length
  };
}

export function getTriggeredAdaptiveSets(
  answers: AnswerMap,
  context: { hasEquipmentBudgetLines?: boolean } = {}
): AdaptiveQuestionSet[] {
  const triggered = adaptiveQuestionSets.filter((set) =>
    set.triggers.some((trigger) => evaluateCondition(trigger, answers, context))
  );
  const byId = new Map(triggered.map((set) => [set.id, set]));
  const addSet = (id: string) => {
    const set = adaptiveQuestionSets.find((candidate) => candidate.id === id);
    if (set) byId.set(id, set);
  };

  const channel = String(answers.mainReleaseChannel ?? "");
  if (
    channel.includes("YouTube") ||
    channel.includes("Patreon") ||
    channel.includes("Both") ||
    isValuePresent(answers.editingLevel) ||
    ["yes", "unsure"].includes(String(answers.involvesFilming ?? ""))
  ) {
    addSet("AQS-DELIVERABLES");
  }
  if (answers.productionFormat === "Documentary/interview") {
    addSet("AQS-AUDIO");
  }

  return Array.from(byId.values());
}

export function isSocialChannelValue(value: AnswerValue): boolean {
  const values = asArray(value);
  return values.some((entry) =>
    socialChannels.some((channel) => entry.toLowerCase().includes(channel.toLowerCase()))
  );
}

function cleanToken(token: string): string {
  return token.trim().replace(/^['"]|['"]$/g, "");
}

function splitList(listText: string): string[] {
  return listText
    .split(",")
    .map((item) => cleanToken(item))
    .filter(Boolean);
}

function valueEquals(actual: AnswerValue, expected: string): boolean {
  if (expected === "null") return actual === null || actual === undefined || actual === "";
  if (Array.isArray(actual)) return actual.some((item) => String(item) === expected);
  return String(actual ?? "") === expected;
}

function containsValue(actual: AnswerValue, expected: string): boolean {
  if (expected === "social channel") return isSocialChannelValue(actual);
  if (Array.isArray(actual)) {
    return actual.some((item) => String(item).toLowerCase().includes(expected.toLowerCase()));
  }
  return String(actual ?? "").toLowerCase().includes(expected.toLowerCase());
}

function toCamelCase(text: string): string {
  const words = text
    .replace(/[^a-zA-Z0-9 ]/g, " ")
    .trim()
    .split(/\s+/);
  return words
    .map((word, index) =>
      index === 0
        ? word.toLowerCase()
        : word.charAt(0).toUpperCase() + word.slice(1).toLowerCase()
    )
    .join("");
}

function evaluateAtomicCondition(
  expression: string,
  answers: AnswerMap,
  context: { hasEquipmentBudgetLines?: boolean }
): boolean {
  const condition = expression.trim();

  if (!condition) return true;
  if (condition === "any equipment budget line exists") return Boolean(context.hasEquipmentBudgetLines);
  if (condition === "requiredOutputVersions not empty") {
    return asArray(answers.requiredOutputVersions).length > 0;
  }
  if (condition === "finalDeliverables not empty") {
    return asArray(answers.finalDeliverables).length > 0;
  }
  if (condition === "secondaryReleaseChannels contains social channel") {
    return isSocialChannelValue(answers.secondaryReleaseChannels);
  }

  const inMatch = condition.match(/^([A-Za-z0-9_]+)\s+in\s+\[(.*)]$/);
  if (inMatch) {
    const [, field, listText] = inMatch;
    const expected = splitList(listText);
    return expected.some((item) => valueEquals(answers[field], item));
  }

  const notInMatch = condition.match(/^([A-Za-z0-9_]+)\s+not in\s+\[(.*)]$/);
  if (notInMatch) {
    const [, field, listText] = notInMatch;
    const expected = splitList(listText);
    return expected.every((item) => !valueEquals(answers[field], item));
  }

  const compareMatch = condition.match(/^([A-Za-z0-9_]+)\s*(==|!=|>=|<=|>|<)\s*(.*)$/);
  if (compareMatch) {
    const [, field, operator, rawExpected] = compareMatch;
    const actual = answers[field];
    const expected = cleanToken(rawExpected);
    if (operator === "==") return valueEquals(actual, expected);
    if (operator === "!=") return !valueEquals(actual, expected);
    const actualNumber = Number(actual);
    const expectedNumber = Number(expected);
    if (!Number.isFinite(actualNumber) || !Number.isFinite(expectedNumber)) return false;
    if (operator === ">") return actualNumber > expectedNumber;
    if (operator === "<") return actualNumber < expectedNumber;
    if (operator === ">=") return actualNumber >= expectedNumber;
    if (operator === "<=") return actualNumber <= expectedNumber;
  }

  const containsMatch = condition.match(/^([A-Za-z0-9_]+)\s+contains\s+(.+)$/);
  if (containsMatch) {
    const [, field, rawExpected] = containsMatch;
    return containsValue(answers[field], cleanToken(rawExpected));
  }

  const notEmptyMatch = condition.match(/^([A-Za-z0-9_]+)\s+not empty$/);
  if (notEmptyMatch) return isValuePresent(answers[notEmptyMatch[1]]);

  const isNotNullMatch = condition.match(/^([A-Za-z0-9_]+)\s+is not null$/);
  if (isNotNullMatch) return isValuePresent(answers[isNotNullMatch[1]]);

  if (condition === "Public or paid release") {
    const channel = String(answers.mainReleaseChannel ?? "");
    return channel.includes("YouTube") || channel.includes("Patreon") || channel.includes("Both");
  }

  if (condition === "Filming/recording produces media") {
    return ["yes", "unsure"].includes(String(answers.involvesFilming ?? ""));
  }

  if (condition === "Multiple cameras") {
    return ["Two cameras", "Three or more cameras", "Live-switched multicam"].includes(
      String(answers.cameraSetup ?? "")
    );
  }

  if (condition === "External audio") {
    return [
      "Multiple microphones",
      "Radio/lavalier microphones",
      "Boom microphone",
      "Live mixed audio"
    ].includes(String(answers.audioSetup ?? ""));
  }

  if (condition === "Editing required") return isValuePresent(answers.editingLevel);
  if (
    [
      "Simple assembly edit",
      "Standard edit",
      "Multicam edit",
      "High-polish creative edit",
      "Trailer/social-first edit"
    ].includes(condition)
  ) {
    return answers.editingLevel === condition;
  }

  if (condition === "Colour correction/grading required") {
    return ["yes", "unsure"].includes(String(answers.needsColourFinish ?? ""));
  }

  if (condition === "Original graphics selected") {
    return ["yes", "unsure"].includes(String(answers.needsOriginalVisualAssets ?? ""));
  }

  if (condition.toLowerCase().endsWith(" required")) {
    return isTruthyAnswer(answers[toCamelCase(condition)]);
  }

  const derivedKey = toCamelCase(condition);
  return isTruthyAnswer(answers[derivedKey]);
}

export function evaluateCondition(
  expression: string,
  answers: AnswerMap,
  context: { hasEquipmentBudgetLines?: boolean } = {}
): boolean {
  if (!expression.trim()) return true;
  const protectedExpression = expression
    .replaceAll("Three or more cameras", "Three__OR__more cameras")
    .replaceAll("Other / unsure", "Other / unsure");
  const restore = (value: string) => value.replaceAll("Three__OR__more cameras", "Three or more cameras");
  const orParts = protectedExpression.split(/\s+or\s+/i).map(restore);
  return orParts.some((orPart) =>
    orPart
      .split(/\s+and\s+/i)
      .every((andPart) => evaluateAtomicCondition(andPart, answers, context))
  );
}
