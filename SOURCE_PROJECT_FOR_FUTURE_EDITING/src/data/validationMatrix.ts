import rawValidationMatrix from "../../locked_budget_planner_pack/planuf_stage2_implementation_pack/source_data/validationMatrix.locked.json";
import type { ValidationRule } from "../types";

export const validationMatrix = rawValidationMatrix as ValidationRule[];

export const validationCategories = Array.from(
  new Set(validationMatrix.map((rule) => rule.category))
);
