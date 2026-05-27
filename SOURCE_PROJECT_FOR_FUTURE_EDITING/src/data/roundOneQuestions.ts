import rawRoundOne from "../../locked_budget_planner_pack/planuf_stage2_implementation_pack/source_data/roundOneQuestions.locked.json";
import type { RoundOneSection } from "../types";

export const roundOneSections = rawRoundOne as RoundOneSection[];

export const roundOneQuestionIds = roundOneSections.flatMap((section) =>
  section.questions.map((question) => question.id)
);
