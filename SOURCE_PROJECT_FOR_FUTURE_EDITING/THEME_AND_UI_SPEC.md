# THEME_AND_UI_SPEC.md

## Visual direction

The app should look smart, professional, and modern.

Do not make it look like:
- a default blue web app,
- a generic SaaS dashboard,
- a fake mobile game UI,
- an over-bevelled HUD,
- a procedural asset pack.

## Planuf colour direction

Use a deep purple as the Planuf primary colour.

Recommended palette:

| Token | Colour | Use |
|---|---:|---|
| `--planuf-purple-950` | `#14091F` | deepest app background |
| `--planuf-purple-900` | `#1E0D2F` | main shell background |
| `--planuf-purple-800` | `#2B124C` | primary brand purple |
| `--planuf-purple-700` | `#3B1A67` | elevated panels / active states |
| `--planuf-purple-600` | `#51258A` | secondary purple accents |
| `--planuf-lime-400` | `#D6F36A` | complementary accent / primary CTA background |
| `--planuf-lime-300` | `#E7FF94` | hover/highlight accent |
| `--planuf-cream` | `#F7F1E6` | warm light text/cards |
| `--planuf-muted` | `#B9AFC5` | secondary text |
| `--planuf-border` | `#4A3264` | borders/dividers |
| `--planuf-danger` | `#FF6B6B` | errors |
| `--planuf-warning` | `#F4C15D` | warnings |
| `--planuf-success` | `#7DE08A` | success |

## Complementary-colour usage

Primary CTA buttons:
- background: `#D6F36A`
- text: `#2B124C`

Secondary buttons:
- background: `#2B124C`
- text: `#E7FF94`
- border: `#D6F36A`

Main app background:
- dark purple gradient from `#14091F` to `#2B124C`.

Cards:
- dark purple surface with soft border, or warm cream surface for high-readability content.
- cream cards should use deep purple text.
- purple cards should use cream text.

Avoid default blue.

## Component style

Use:
- rounded corners,
- soft shadows,
- clear spacing,
- good contrast,
- readable forms,
- clean dashboards,
- professional card grids,
- mobile-first responsive layout.

Do not use icon libraries. If icons are missing, use text labels until custom assets exist.
