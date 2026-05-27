# PRODUCTION_SCHEDULE_SPEC.md

# Production Schedule Module

## Purpose

The schedule module should help Planuf plan when content is released and work backwards to show when filming, editing, delivery, and marketing preparation need to happen.

## Key concept

If Planuf chooses a release date, the app should calculate backwards.

Example:

- release date = chosen by user
- marketing/final prep lead time = 30 days before release
- editing duration = based on editor profile and episode count
- transfer/postage/media prep time = default 5 days
- filming duration = based on budget/production details
- contingency = default 7 days

The app should calculate:

- release date,
- final delivery deadline,
- edit completion deadline,
- edit start date,
- media transfer/postage deadline,
- filming completion deadline,
- filming start date.

## Default planning assumptions

Create editable admin defaults:

| Field | Default |
|---|---:|
| marketingLeadTimeDays | 30 |
| mediaOrganisationDays | 1 |
| postageTransferDays | 4 |
| combinedMediaTransferDays | 5 |
| defaultContingencyDays | 7 |
| unknownDataBehaviour | show “Data unknown” |
| defaultEditingEpisodesPerDay | 1 |
| defaultReviewDays | 3 |

## Editor profiles

Create editor profiles.

Initial example:

### Ollie

- name: Ollie
- role: Editor
- speed: 1.5 episodes per day
- note: User has described Ollie as able to turn around up to roughly 24 episodes in about two weeks.
- availability: unknown
- transferMethod: physical drive/postage unless changed
- defaultReviewDays: 3

Admins must be able to edit editor profiles.

## Calculation method

Use:

`editingDays = ceil(episodeCount / editorEpisodesPerDay)`

Then:

`finalDeliveryDeadline = releaseDate - marketingLeadTimeDays`

`editCompletionDeadline = finalDeliveryDeadline`

`editStartDate = editCompletionDeadline - editingDays - defaultReviewDays`

`mediaReadyForEditorDate = editStartDate`

`mediaTransferStartDate = mediaReadyForEditorDate - combinedMediaTransferDays`

`filmingCompletionDeadline = mediaTransferStartDate`

`filmingStartDeadline = filmingCompletionDeadline - filmingDays - defaultContingencyDays`

If any input is missing, show “Data unknown” for that part rather than inventing a date.

## Schedule item fields

- id
- linkedIdeaId
- linkedBudgetId
- title
- releaseDate
- releaseChannel
- episodeCount
- runtimeMinutes
- editorId
- filmingDays
- editingDaysCalculated
- marketingLeadTimeDays
- mediaTransferDays
- contingencyDays
- calculatedDates
- unknownDataWarnings
- notes

## UI requirements

Show:
- calendar grid,
- production timeline list,
- release card,
- calculated backwards plan,
- unknown data warnings.

Drag-and-drop is desirable but optional. If not implemented first pass, use date pickers and a clear schedule list.
