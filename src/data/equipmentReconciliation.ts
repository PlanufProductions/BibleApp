import rawEquipmentReconciliation from "../../locked_budget_planner_pack/planuf_stage2_implementation_pack/source_data/equipmentReconciliation.locked.json";

export const equipmentReconciliationRules = rawEquipmentReconciliation as {
  principle: string;
  totals: Array<{ id: string; meaning: string }>;
  statuses: Record<string, { cashBudgetEffect: string; valueEffect: string }>;
  priceLocking: Record<string, string>;
};
