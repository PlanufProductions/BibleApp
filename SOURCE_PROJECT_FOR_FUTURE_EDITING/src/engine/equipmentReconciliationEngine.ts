import { equipmentReconciliationRules } from "../data/equipmentReconciliation";
import type { BudgetLine, BudgetTotals, ProductionStatus, ReconciliationStatus } from "../types";

export const reconciliationStatuses = Object.keys(
  equipmentReconciliationRules.statuses
) as ReconciliationStatus[];

export const lockedProductionStatuses: ProductionStatus[] = [
  "approved",
  "greenlit",
  "in_production",
  "in_post",
  "completed",
  "archived"
];

export function isBudgetLocked(status: ProductionStatus): boolean {
  return lockedProductionStatuses.includes(status);
}

export function calculateBudgetTotals(
  lines: BudgetLine[],
  contingencyIncluded: boolean,
  contingencyRate = 0.1
): BudgetTotals {
  const fullProductionRequirementValue = lines.reduce((sum, line) => sum + line.fullValue, 0);
  let planufSuppliedValue = 0;
  let companyInvestmentRequest = 0;
  let productionBudgetRequest = 0;

  for (const line of lines) {
    const status = line.reconciliationStatus;
    if (status === "owned_by_planuf" || status === "supplied_by_contributor") {
      planufSuppliedValue += line.fullValue;
    } else if (status === "company_investment_request") {
      companyInvestmentRequest += line.fullValue;
    } else if (status === "not_approved") {
      continue;
    } else {
      productionBudgetRequest += line.fullValue;
    }
  }

  const contingency = contingencyIncluded ? Math.round(productionBudgetRequest * contingencyRate) : 0;
  return {
    fullProductionRequirementValue,
    planufSuppliedValue,
    companyInvestmentRequest,
    productionBudgetRequest,
    contingency,
    finalRequestedBudget: productionBudgetRequest + contingency
  };
}

export function applyReconciliation(
  lines: BudgetLine[],
  statuses: Record<string, ReconciliationStatus>
): BudgetLine[] {
  return lines.map((line) => ({
    ...line,
    reconciliationStatus: statuses[line.id] ?? line.reconciliationStatus
  }));
}
