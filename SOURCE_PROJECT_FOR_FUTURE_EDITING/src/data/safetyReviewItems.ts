import rawSafetyItems from "../../locked_budget_planner_pack/planuf_stage2_implementation_pack/source_data/safetyReviewItems.locked.json";

export const safetyReviewItems = rawSafetyItems as Record<string, string[]>;

export const flattenedSafetyReviewItems = Object.entries(safetyReviewItems).flatMap(
  ([category, items]) => items.map((item) => ({ category, item }))
);
