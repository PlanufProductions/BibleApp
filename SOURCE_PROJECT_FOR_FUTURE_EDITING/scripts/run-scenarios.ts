import { runScenarioTests } from "../src/engine/scenarioEngine";

const results = runScenarioTests();
const passed = results.filter((result) => result.passed).length;

for (const result of results) {
  const status = result.passed ? "PASS" : "FAIL";
  console.log(`${status} ${result.id} ${result.name}`);
  if (!result.passed) {
    const missing = [
      ...result.missingTriggers.map((item) => `missing trigger ${item}`),
      ...result.missingBudgetIncludes.map((item) => `missing budget ${item}`),
      ...result.missingRisks.map((item) => `missing risk ${item}`),
      ...result.missingSafetyReviewIncludes.map((item) => `missing safety ${item}`),
      ...result.missingRecommendations.map((item) => `missing recommendation ${item}`),
      ...result.missingAdminBehaviour.map((item) => `missing admin behaviour ${item}`)
    ];
    console.log(`  ${missing.join("; ")}`);
  }
}

console.log(`Scenario results: ${passed}/${results.length} passed`);

if (passed !== results.length) {
  process.exitCode = 1;
}
