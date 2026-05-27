# AGENTS.md — Planuf Productions App

## Project identity

Build the Planuf Productions company app.

Company name: Planuf Productions, spelled P-L-A-N-U-F.

Do not mention Roll Britannia anywhere.

## Build standard

This is a professional internal production-company app, not a generic SaaS dashboard and not a game UI.

Use React + TypeScript + Vite. Tailwind/CSS is allowed and preferred for layout, components, styling, forms, cards, tables, and responsive UI.

Use a smart deep-purple Planuf theme with a complementary yellow-green/lime-gold accent. Do not use the standard blue default app palette.

## Visual rules

The UI should look smart, clean, premium, and practical.

Use CSS/Tailwind for polished app surfaces.

Do not use SVG icon libraries such as lucide-react, heroicons, react-icons, fontawesome, or iconify.

Avoid SVG entirely unless the user explicitly approves it later.

If icons are needed before custom assets exist, prefer text labels, CSS-only symbols, or simple image placeholders in `/public/assets`.

Do not spend time generating fake raster asset packs.

## Source of truth

For the Production Budget Planner, use the locked files inside:

`locked_budget_planner_pack/planuf_stage2_implementation_pack/`

Especially:

- `ROUND_ONE_INTAKE_SPEC.md`
- `LOCKED_VALIDATION_MATRIX.md`
- `ADAPTIVE_RULES_SPEC.md`
- `SAFETY_REVIEW_SPEC.md`
- `EQUIPMENT_RECONCILIATION_SPEC.md`
- `SCENARIO_TESTS_SPEC.md`
- `source_data/*.json`

The validation matrix and budgeting rules are locked. You may choose the TypeScript architecture, but you must not simplify, merge, rename, remove, or reinterpret the rules.

## Required validation

Before final response, run:

- `npm run build`
- `npm run test:scenarios` if implemented
- `npm run validate:no-svg` if implemented

Report failures honestly.
