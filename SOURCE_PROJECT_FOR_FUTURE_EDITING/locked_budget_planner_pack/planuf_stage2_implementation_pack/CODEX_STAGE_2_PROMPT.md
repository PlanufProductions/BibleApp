# Codex Stage 2 Prompt

You are continuing the Planuf Productions Budget Planner project.

This is Stage 2: build the functional app prototype from the supplied locked implementation pack.

## Read these first
- PLANUF_PRODUCT_SPEC.md
- ROUND_ONE_INTAKE_SPEC.md
- LOCKED_VALIDATION_MATRIX.md
- ADAPTIVE_RULES_SPEC.md
- SAFETY_REVIEW_SPEC.md
- EQUIPMENT_RECONCILIATION_SPEC.md
- SCENARIO_TESTS_SPEC.md
- AUDIT_REPORT.md
- all files in /source_data/

## Important correction
Do not interpret this as “do not code”. You must code the app.

You may choose the best TypeScript/React architecture, but the business rules are locked. Do not simplify, merge, rename, remove, or reinterpret any supplied rule, question, safety item, equipment reconciliation status, or scenario test.

## Build goal
Build a working PWA-ready prototype with Planuf dashboard, Production Budget Planner, mandatory Round 1 intake, adaptive Round 2, data-driven validation matrix, budget engine, equipment reconciliation, role overload engine, safety review, summary/detail budget views, admin rate/equipment/supplier prototypes, localStorage persistence, exports, and /dev/validation scenario test results.

## Visual rules remain absolute
No SVG. No inline SVG. No data:image/svg+xml. No icon fonts. No icon libraries. No emoji UI icons. No default browser controls as visible final UI. No plain CSS UI as final visual design. Every visible UI-related element must use proper raster assets.

The previous Stage 1 procedural asset pack is not automatically accepted. If it looks like empty bevel placeholders, create /docs/visual-quality-audit.md and honestly mark those assets as below quality.

## Required routes
/, /budget, /budget/new, /budget/intake/:sectionId, /budget/adaptive/:sectionId, /budget/safety-review, /budget/summary, /budget/detail, /admin, /admin/rates, /admin/equipment, /admin/suppliers, /dev/assets-preview, /dev/validation.

## Required source files
Create/update /src/data/roundOneQuestions.ts, adaptiveQuestionSets.ts, validationMatrix.ts, budgetCatalogue.ts, equipmentCatalogue.ts, defaultRates.ts, helpText.ts, safetyReviewItems.ts, testScenarios.ts.

## Required engines
Create/update /src/engine/questionEngine.ts, budgetEngine.ts, validationEngine.ts, equipmentReconciliationEngine.ts, roleOverloadEngine.ts, exportEngine.ts, persistenceEngine.ts.

## Mandatory workflow
Create production -> complete Round 1 -> derive scale from episode count -> generate Round 2 -> answer/decline/mark unsure -> generate budget -> run role overload checks -> safety review -> reconcile equipment/rates -> summary/detail -> lock/approve -> export.

## Button wording
Do not use “Save and Continue”. Use “Continue to [Next Section Name]”, “Build Detailed Budget Plan”, “Continue to Safety Review”, “Continue to Production Summary”. Progress autosaves.

## Equipment logic
The request initially assumes nothing is owned. Calculate Full Production Requirement Value, Planuf Supplied Value, Company Investment Request, Production Budget Request, Contingency, Final Requested Budget. Use statuses exactly as EQUIPMENT_RECONCILIATION_SPEC.md defines them.

## Export validation
Block final export unless identity, release plan, Round 1, triggered Round 2, skipped review, equipment reconciliation status, role overload checks, rights/public-paid checks, post-production consideration, contingency, and totals are complete.

## Scenario tests
Implement SCENARIO_TESTS_SPEC.md. Show pass/fail results in /dev/validation.

## Do not do
Do not mention Roll Britannia. Do not treat YouTube/Patreon as production formats. Do not ask full series as a production-type option. Do not auto-update locked approved/greenlit/completed budgets. Do not silently discard skipped cost areas. Do not turn the validation matrix into prose only. Do not use SVG/icon libraries/default visible UI controls.

## Final response from Codex must include
Functionality built, routes/pages, question engine, validation matrix implementation, budget engine, equipment reconciliation, safety review, role overload warnings, local run instructions, validation script instructions, scenario test results, visual quality audit status, no-SVG confirmation, known limitations.
