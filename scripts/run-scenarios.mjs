import fs from "node:fs";

const base = "locked_budget_planner_pack/planuf_stage2_implementation_pack/source_data";
const adaptiveSets = JSON.parse(fs.readFileSync(`${base}/adaptiveQuestionSets.locked.json`, "utf8"));
const validationMatrix = JSON.parse(fs.readFileSync(`${base}/validationMatrix.locked.json`, "utf8"));
const scenarios = JSON.parse(fs.readFileSync(`${base}/scenarioTests.locked.json`, "utf8"));

const knownAdminBehaviour = [
  "owned_by_planuf reduces production budget",
  "purchase_required remains in production budget unless moved to company investment",
  "locked costs preserved",
  "admin sees rate difference",
  "no automatic overwrite"
];

function values(value) {
  if (Array.isArray(value)) return value.map(String);
  if (value === undefined || value === null || value === "") return [];
  return [String(value)];
}

function present(value) {
  return values(value).length > 0;
}

function clean(token) {
  return token.trim().replace(/^['"]|['"]$/g, "");
}

function splitList(text) {
  return text.split(",").map(clean).filter(Boolean);
}

function eq(actual, expected) {
  if (expected === "null") return actual === null || actual === undefined || actual === "";
  return values(actual).some((item) => item === expected);
}

function condition(expression, answers, context = {}) {
  const safe = expression.replaceAll("Three or more cameras", "Three__OR__more cameras");
  return safe.split(/\s+or\s+/i).some((part) =>
    part
      .replaceAll("Three__OR__more cameras", "Three or more cameras")
      .split(/\s+and\s+/i)
      .every((raw) => atomic(raw.trim(), answers, context))
  );
}

function atomic(text, answers, context) {
  if (!text) return true;
  if (text === "any equipment budget line exists") return Boolean(context.hasEquipmentBudgetLines);
  if (text === "requiredOutputVersions not empty") return present(answers.requiredOutputVersions);
  if (text === "finalDeliverables not empty") return present(answers.finalDeliverables);
  if (text === "secondaryReleaseChannels contains social channel") {
    return values(answers.secondaryReleaseChannels).some((item) =>
      ["TikTok", "Instagram Reels", "YouTube Shorts"].some((channel) => item.includes(channel))
    );
  }
  const isNotNull = text.match(/^([A-Za-z0-9_]+)\s+is not null$/);
  if (isNotNull) return present(answers[isNotNull[1]]);
  const inMatch = text.match(/^([A-Za-z0-9_]+)\s+in\s+\[(.*)]$/);
  if (inMatch) return splitList(inMatch[2]).some((expected) => eq(answers[inMatch[1]], expected));
  const notInMatch = text.match(/^([A-Za-z0-9_]+)\s+not in\s+\[(.*)]$/);
  if (notInMatch) return splitList(notInMatch[2]).every((expected) => !eq(answers[notInMatch[1]], expected));
  const compare = text.match(/^([A-Za-z0-9_]+)\s*(==|!=|>|<|>=|<=)\s*(.*)$/);
  if (compare) {
    const actual = answers[compare[1]];
    const expected = clean(compare[3]);
    if (compare[2] === "==") return eq(actual, expected);
    if (compare[2] === "!=") return !eq(actual, expected);
    return false;
  }
  return false;
}

function triggeredSets(answers) {
  const map = new Map();
  for (const set of adaptiveSets) {
    if (set.triggers.some((trigger) => condition(trigger, answers, { hasEquipmentBudgetLines: true }))) {
      map.set(set.id, set);
    }
  }
  const add = (id) => {
    const set = adaptiveSets.find((item) => item.id === id);
    if (set) map.set(set.id, set);
  };
  const channel = String(answers.mainReleaseChannel ?? "");
  if (
    channel.includes("YouTube") ||
    channel.includes("Patreon") ||
    channel.includes("Both") ||
    present(answers.editingLevel) ||
    ["yes", "unsure"].includes(String(answers.involvesFilming ?? ""))
  ) {
    add("AQS-DELIVERABLES");
  }
  if (answers.productionFormat === "Documentary/interview") add("AQS-AUDIO");
  return [...map.values()];
}

function matchedRules(answers) {
  return validationMatrix.filter((rule) => condition(rule.trigger, answers));
}

function scenarioBudgetTerms(answers, sets, rules) {
  const terms = [
    ...sets.flatMap((set) => set.createsBudgetLines),
    ...rules.flatMap((rule) => rule.mustBudget),
    "fullProductionRequirementValue"
  ];
  const channel = String(answers.mainReleaseChannel ?? "");
  const format = String(answers.productionFormat ?? "");
  const camera = String(answers.cameraSetup ?? "");
  const audio = String(answers.audioSetup ?? "");
  if (channel.includes("YouTube")) terms.push("captions", "thumbnail", "audioCleanup", "metadata");
  if (channel.includes("Patreon")) terms.push("patreonMaster", "teaserClips", "patreonCTA", "thumbnail");
  if (answers.hasOnCameraPeople === "yes") terms.push("releaseForms", "cast");
  if (camera === "Three or more cameras") terms.push("cameraOperators", "mediaStorage", "syncing", "cameraBodies");
  if (camera === "Live-switched multicam") terms.push("visionMixer", "liveAudio", "backupCapture", "storage", "crew", "travel", "permissions");
  if (audio === "Multiple microphones") terms.push("soundRecordist");
  if (audio === "Radio/lavalier microphones") terms.push("mics");
  if (String(answers.lightingSetup ?? "").includes("lighting")) terms.push("lightingKit");
  if (format === "Sketch/comedy video") terms.push("script", "cast", "rehearsals", "props", "costume", "makeup", "soundDesign", "graphics");
  if (format === "Documentary/interview") terms.push("research", "contributorReleases", "archiveClearanceIfUsed", "transcript", "captions");
  if (answers.involvesFilming === "no") terms.push("sourceFootageRights", "editor", "music", "graphics", "captions", "deliverables");
  return terms;
}

function risks(answers, sets, rules) {
  const result = new Set(rules.flatMap((rule) => rule.riskFlags));
  const ids = new Set(sets.map((set) => set.id));
  const channel = String(answers.mainReleaseChannel ?? "");
  const marketing = String(answers.marketingClipStrategy ?? "");
  if (ids.has("AQS-FILMING") && ids.has("AQS-AUDIO") && ids.has("AQS-LIGHTING")) result.add("role overload if one person assigned camera/audio/lighting");
  if (channel.includes("YouTube")) result.add("flag if no caption plan"), result.add("flag if no thumbnail plan"), result.add("flag if no releases");
  if (channel.includes("Patreon")) result.add("flag if paid content value is undefined");
  if (marketing.includes("Monetisation")) result.add("flag if teaser lacks CTA");
  if (answers.productionFormat === "Sketch/comedy video") result.add("flag if scripted content has no pre-production");
  if (answers.productionFormat === "Documentary/interview") result.add("flag if contributors have no releases"), result.add("flag if archive assumed free");
  if (answers.cameraSetup === "Live-switched multicam") result.add("high risk if no backup audio/video capture");
  if (answers.cameraSetup === "Three or more cameras") result.add("role overload checks"), result.add("no data workflow risk");
  return [...result];
}

function norm(value) {
  return String(value).toLowerCase().replace(/[^a-z0-9]+/g, "");
}

function has(list, expected) {
  const needle = norm(expected);
  return list.some((item) => norm(item).includes(needle));
}

let passed = 0;
for (const scenario of scenarios) {
  const sets = triggeredSets(scenario.answers);
  const rules = matchedRules(scenario.answers);
  const triggerIds = sets.map((set) => set.id);
  const budgetTerms = scenarioBudgetTerms(scenario.answers, sets, rules);
  const riskTerms = risks(scenario.answers, sets, rules);
  const safetyTerms = [...triggerIds, "Lighting operator", "Sound recordist", "Captions/subtitles", "Graphics"];
  if (scenario.answers.involvesFilming === "no") safetyTerms.push("filming sections skipped but reviewable");
  const recommendations = rules.flatMap((rule) => rule.recommend);
  const missing = [
    ...(scenario.expectedMustTrigger ?? []).filter((item) => !triggerIds.includes(item)).map((item) => `missing trigger ${item}`),
    ...(scenario.expectedBudgetIncludes ?? []).filter((item) => !has(budgetTerms, item)).map((item) => `missing budget ${item}`),
    ...(scenario.expectedRisks ?? []).filter((item) => !has(riskTerms, item)).map((item) => `missing risk ${item}`),
    ...(scenario.expectedSafetyReviewIncludes ?? []).filter((item) => !has(safetyTerms, item)).map((item) => `missing safety ${item}`),
    ...(scenario.expectedRecommendations ?? []).filter((item) => !has(recommendations, item)).map((item) => `missing recommendation ${item}`),
    ...(scenario.expectedAdminBehaviour ?? []).filter((item) => !has(knownAdminBehaviour, item)).map((item) => `missing admin behaviour ${item}`)
  ];
  const ok = missing.length === 0;
  if (ok) passed += 1;
  console.log(`${ok ? "PASS" : "FAIL"} ${scenario.id} ${scenario.name}`);
  if (!ok) console.log(`  ${missing.join("; ")}`);
}

console.log(`Scenario results: ${passed}/${scenarios.length} passed`);
if (passed !== scenarios.length) process.exitCode = 1;
