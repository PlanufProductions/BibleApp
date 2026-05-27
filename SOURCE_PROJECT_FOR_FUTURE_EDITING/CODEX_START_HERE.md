# CODEX_START_HERE.md

You are building the Planuf Productions internal company app.

Read this file first. Then read:

- `AGENTS.md`
- `PLANUF_FULL_APP_SPEC.md`
- `THEME_AND_UI_SPEC.md`
- `PRODUCTION_SCHEDULE_SPEC.md`
- `USERS_AND_MESSAGES_SPEC.md`
- everything inside `locked_budget_planner_pack/planuf_stage2_implementation_pack/`

## Important

You must code the app.

Do not interpret any instruction as “do not code”.

You may choose the best React/TypeScript architecture.

But the Production Budget Planner’s business rules are locked. Do not simplify, merge, rename, remove, or reinterpret the locked validation matrix, adaptive rules, safety review items, equipment reconciliation rules, or scenario tests.

## Technology

Use:

- React
- TypeScript
- Vite
- Tailwind CSS / CSS
- localStorage persistence
- PWA-ready structure if practical

Do not use a backend yet.

Do not use paid APIs.

## Visual style

Use the Planuf deep purple theme from `THEME_AND_UI_SPEC.md`.

Do not use the default blue app palette.

The app should look smart, clean, premium and practical.

CSS/Tailwind is allowed for UI surfaces.

Do not generate fake raster UI asset packs.

Avoid SVG and SVG icon libraries.

Do not use lucide-react, heroicons, react-icons, fontawesome, material icons, or iconify.

If icons are needed, use text labels or simple CSS/pseudo elements until proper custom image assets exist.

## Required modules

Build these modules:

1. Home Dashboard
2. Ideas Board
3. Production Budget Planner
4. Production Schedule
5. Internal Messages
6. Admin Settings

Future modules can appear as Coming Soon if useful:

- Supplier & Crew Database
- Actual Spend Tracker
- Asset & Document Library
- Content Release Planner
- Analytics & Revenue Tracking

## Required routes

Create routes like:

- `/`
- `/ideas`
- `/ideas/:ideaId`
- `/budget`
- `/budget/new`
- `/budget/intake/:sectionId`
- `/budget/adaptive/:sectionId`
- `/budget/safety-review`
- `/budget/summary/:budgetId`
- `/budget/detail/:budgetId`
- `/schedule`
- `/schedule/:scheduleItemId`
- `/messages`
- `/messages/:threadId`
- `/admin`
- `/admin/users`
- `/admin/rates`
- `/admin/equipment`
- `/admin/suppliers`
- `/admin/scheduling-defaults`
- `/dev/validation`

## Home dashboard

The dashboard should show:

- Planuf Productions name
- motto: “A good plan always ends in fun.”
- logged-in user
- main module cards:
  - Ideas Board
  - Production Budget Planner
  - Production Schedule
  - Internal Messages
  - Admin Settings

It should also show:
- recent ideas,
- budgets in progress,
- upcoming scheduled releases,
- unread messages.

## Users

Seed local demo users:

- Chip — Admin
- Alex — Admin

Add a simple demo login/account switcher.

Admins can create additional users.

## Ideas Board

Users can create ideas with:
- title,
- short pitch,
- concept description,
- production format,
- intended release channel,
- marketing strategy,
- owner,
- status,
- notes.

Ideas can link to budgets.

An idea detail page should include:

- “Plan budget for this idea”
- “Schedule this production” if budget exists or admin allows it
- linked messages/comments

## Production Budget Planner

Use the locked budget planner pack.

Read and implement:

- `ROUND_ONE_INTAKE_SPEC.md`
- `LOCKED_VALIDATION_MATRIX.md`
- `ADAPTIVE_RULES_SPEC.md`
- `SAFETY_REVIEW_SPEC.md`
- `EQUIPMENT_RECONCILIATION_SPEC.md`
- `SCENARIO_TESTS_SPEC.md`
- `source_data/*.json`

The budget planner must include:

- mandatory Round 1 intake,
- adaptive Round 2 flow,
- budget engine,
- role overload engine,
- equipment reconciliation,
- safety review,
- summary page,
- detailed budget page,
- export validation,
- scenario tests visible in `/dev/validation`.

Do not ask “full series” as a production format.

Do not treat YouTube or Patreon as production formats.

Correct logic:

- Production format = what is being made.
- Release channel = where it goes.
- Scale = derived from episode count.
- YouTube = free public content.
- Patreon = paid/exclusive content.
- TikTok/Instagram/YouTube Shorts = marketing clips.
- Marketing strategy = growth / monetisation / mixed / none / unsure.

## Production Schedule

Build the schedule module from `PRODUCTION_SCHEDULE_SPEC.md`.

It should calculate backwards from release date using:

- marketing lead time,
- editing speed,
- editor profile,
- media organisation/postage time,
- filming days,
- contingency.

If data is missing, show “Data unknown” and allow admin to set the missing value.

Seed editor profile:

- Ollie
- editing speed: 1.5 episodes per day
- default review days: 3
- transfer method: physical drive/postage unless changed

## Internal Messages

Build from `USERS_AND_MESSAGES_SPEC.md`.

Users can message one another internally.

Messages can be linked to ideas, budgets or schedule items.

## Admin

Admin can manage:

- users,
- budget rate card,
- equipment catalogue,
- suppliers/contacts,
- scheduling defaults,
- editor profiles,
- production approvals/locks.

## Button wording

Do not use “Save and Continue”.

Use:

- Continue to [Next Section Name]
- Build Detailed Budget Plan
- Continue to Safety Review
- Continue to Production Summary

Autosave progress and show status:

- Saved just now
- Saving...
- Unsaved changes
- Save failed

## Budget totals

The budget planner must calculate:

- Full Production Requirement Value
- Planuf Supplied Value
- Company Investment Request
- Production Budget Request
- Contingency
- Final Requested Budget

## Locked costs

Production statuses:

- draft
- in_review
- approved
- greenlit
- in_production
- in_post
- completed
- archived

Approved, greenlit, in-production, in-post, completed, and archived productions must preserve locked budget snapshots unless an admin manually refreshes rates.

## Validation before export

Block final export unless:

- production identity complete,
- release plan complete,
- all Round 1 questions answered,
- triggered Round 2 sections answered/declined/marked unsure,
- skipped review completed,
- equipment reconciled or marked pending admin review,
- role overload checked,
- public/paid release risks checked,
- post-production considered,
- contingency included or declined with warning,
- totals calculated.

## Build/test

Create or update scripts:

- `npm run build`
- `npm run test:scenarios`
- `npm run validate:no-svg`

If a script cannot be fully implemented in this pass, explain why and leave a clear TODO.

## Final response

When complete, report:

1. routes/pages created,
2. module functionality built,
3. how the locked budget matrix is implemented,
4. how scheduling calculations work,
5. how users/messages work,
6. how ideas link to budgets and schedule items,
7. scenario test results,
8. build result,
9. known limitations.
