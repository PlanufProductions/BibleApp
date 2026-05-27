# Equipment Requirement & Admin Reconciliation

The production request initially assumes nothing is owned. Admin later reconciles requirements against Planuf resources, contributor-supplied items, hire, purchase, or company investment.

## Totals

| ID | Meaning |
| --- | --- |
| fullProductionRequirementValue | What the production would cost if everything had to be sourced from scratch. |
| planufSuppliedValue | Value of equipment/resources Planuf can supply without charging the production. |
| companyInvestmentRequest | Items Planuf may choose to purchase centrally for future reuse. |
| productionBudgetRequest | Actual amount requested from this specific production after admin reconciliation. |
| contingency | Safety margin applied to selected categories or whole budget. |
| finalRequestedBudget | Final production funding request presented to directors. |

## Reconciliation Statuses

| Status | Cash Budget Effect | Value Effect |
| --- | --- | --- |
| owned_by_planuf | remove from production budget | add to Planuf Supplied Value |
| supplied_by_contributor | remove or reduce cost | track as contributor supplied |
| hire_required | include hire cost in production budget | do not add purchase cost |
| purchase_required | include purchase cost unless moved to company investment | add to full requirement value |
| company_investment_request | exclude from production request but flag for company approval | add to Company Investment Request |
| production_budget_required | include in production budget | add to Production Budget Request |
| not_approved | remove from plan | track removed item |
| alternative_supplied | replace with alternative item cost | record substitution |

## Price Locking

| Production Status | Rule |
| --- | --- |
| draft | may update when admin rate card changes |
| in_review | may update or show updated-rate prompt |
| approved | must preserve locked budget snapshot unless admin manually refreshes |
| greenlit | must preserve locked budget snapshot unless admin manually refreshes |
| in_production | must preserve locked budget snapshot unless admin manually refreshes |
| in_post | must preserve locked budget snapshot unless admin manually refreshes |
| completed | never auto-update historical budget |
| archived | never auto-update historical budget |
