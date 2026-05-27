import type { BudgetPlan } from "../types";
import { getBudgetTotals } from "./budgetEngine";
import { validateExport } from "./validationEngine";

export function buildExportPayload(budget: BudgetPlan) {
  const blockers = validateExport(budget);
  if (blockers.length > 0) {
    return {
      ok: false,
      blockers,
      payload: null
    };
  }

  return {
    ok: true,
    blockers: [],
    payload: {
      id: budget.id,
      title: budget.title,
      status: budget.status,
      answers: budget.answers,
      budgetLines: budget.budgetLines,
      totals: getBudgetTotals(budget),
      exportedAt: new Date().toISOString()
    }
  };
}
