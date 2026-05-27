# PLANUF_FULL_APP_SPEC.md

# Planuf Productions Company App

## Purpose

Build the first working version of the Planuf Productions internal company app.

The app is intended to grow into the place where Planuf can:
- collect production ideas,
- plan production budgets,
- schedule releases,
- communicate internally,
- manage users,
- eventually manage suppliers, assets, actual spend, approvals, and analytics.

This build should create the main app shell and the first functional modules.

## Core modules for this build

### 1. Home Dashboard

The home dashboard should show the main modules:

- Ideas Board
- Production Budget Planner
- Production Schedule
- Internal Messages
- Admin Settings

It can also show future/placeholder modules:

- Supplier & Crew Database
- Actual Spend Tracker
- Asset & Document Library
- Content Release Planner
- Analytics & Revenue Tracking

Future modules can be shown as “Coming Soon”.

### 2. Ideas Board

Users can create production ideas.

Each idea should have:

- title,
- short pitch,
- longer concept description,
- format,
- intended release channel,
- marketing strategy,
- status,
- owner,
- notes,
- linked budget ID if a budget exists,
- linked schedule item if scheduled.

Statuses:

- Draft idea
- In discussion
- Ready for budget
- Budget in progress
- Budget completed
- Approved for scheduling
- Scheduled
- Archived

An idea should be able to link to the Budget Planner:

Button/action:
“Plan budget for this idea”

When selected, the Budget Planner should start with that idea’s data prefilled where possible.

### 3. Production Budget Planner

This is the first major module.

Use the locked budget pack inside:

`locked_budget_planner_pack/planuf_stage2_implementation_pack/`

Do not invent a lighter version. Implement the locked Round 1 intake, adaptive rules, safety review, equipment reconciliation, budget totals, role overload checks, and scenario tests.

Important:
The app should not call it “Module 1”. It should simply be the Production Budget Planner.

### 4. Production Schedule

The schedule module should let admins/users plan releases and see backwards-calculated production timelines.

Each scheduled production should link to:
- an idea,
- a budget plan if available,
- release date,
- planned filming dates,
- delivery deadline,
- editor,
- post-production assumptions,
- marketing prep assumptions.

The schedule should support:
- calendar view,
- production list view,
- release timeline view,
- calculated deadline view.

Drag-and-drop is desirable but not mandatory for first build. If drag-and-drop is too much for the first pass, implement date pickers and a clean list/calendar grid first.

### 5. Internal Messages

Build a simple internal messaging system.

Users can:
- send direct messages to another user,
- view inbox,
- view sent messages,
- reply in a thread,
- optionally link a message to an idea, budget, or schedule item.

This can be localStorage only for the prototype.

### 6. Admin Settings

Admin users can:
- create users,
- set user roles,
- update default scheduling assumptions,
- update editor profiles,
- update budget rates,
- update equipment catalogue,
- view locked budget status.

## Users

Create demo local users:

1. Chip
   - role: Admin
2. Alex
   - role: Admin

Admins can create additional users.

For this prototype, use localStorage/auth mock only. Do not build production-grade authentication yet.

Roles:

- Admin
- Producer/User
- Reviewer

Permissions:

Admin:
- all app areas,
- create users,
- edit defaults,
- approve/lock budgets,
- reconcile equipment,
- edit rate card.

Producer/User:
- create ideas,
- create budgets,
- message users,
- view schedule.

Reviewer:
- view ideas, budgets, summaries, risk flags and schedule,
- add comments/messages,
- cannot edit admin settings.

## Data persistence

Use localStorage for the prototype.

Persist:
- users,
- current logged-in user,
- messages,
- ideas,
- budgets,
- answers,
- generated budget lines,
- safety review states,
- equipment reconciliation,
- schedule items,
- editor profiles,
- default planning assumptions,
- locked budget snapshots.

## App flow

A strong production flow should be:

1. Create idea.
2. Discuss idea in messages/comments.
3. Mark idea as ready for budget.
4. Start budget from idea.
5. Complete budget planner.
6. Review budget summary.
7. Admin approves or requests changes.
8. Schedule production/release.
9. Schedule module calculates backward dates.
10. App shows required filming, editing, delivery, and marketing prep dates.
