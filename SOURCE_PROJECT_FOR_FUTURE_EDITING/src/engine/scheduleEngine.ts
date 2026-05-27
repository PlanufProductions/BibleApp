import type { CalculatedSchedule, EditorProfile, ScheduleDefaults, ScheduleItem } from "../types";

function addDays(date: Date, days: number): Date {
  const next = new Date(date);
  next.setDate(next.getDate() + days);
  return next;
}

function toDateString(date: Date): string {
  return date.toISOString().slice(0, 10);
}

function parseDate(date?: string): Date | undefined {
  if (!date) return undefined;
  const parsed = new Date(`${date}T12:00:00`);
  return Number.isNaN(parsed.getTime()) ? undefined : parsed;
}

export function calculateSchedule(
  item: Partial<ScheduleItem>,
  defaults: ScheduleDefaults,
  editor?: EditorProfile
): CalculatedSchedule {
  const warnings: string[] = [];
  const releaseDate = parseDate(item.releaseDate);
  const episodeCount = Number(item.episodeCount);
  const filmingDays = Number(item.filmingDays);
  const editorSpeed = editor?.speed ?? defaults.defaultEditingEpisodesPerDay;
  const reviewDays = editor?.defaultReviewDays ?? defaults.defaultReviewDays;
  const marketingLeadTimeDays = item.marketingLeadTimeDays ?? defaults.marketingLeadTimeDays;
  const mediaTransferDays = item.mediaTransferDays ?? defaults.combinedMediaTransferDays;
  const contingencyDays = item.contingencyDays ?? defaults.defaultContingencyDays;

  if (!releaseDate) warnings.push("Data unknown: release date");
  if (!Number.isFinite(episodeCount) || episodeCount <= 0) warnings.push("Data unknown: episode count");
  if (!Number.isFinite(filmingDays) || filmingDays <= 0) warnings.push("Data unknown: filming days");
  if (!editor) warnings.push("Data unknown: editor profile");

  if (warnings.length > 0 || !releaseDate) return { warnings };

  const editingDays = Math.ceil(episodeCount / editorSpeed);
  const finalDeliveryDeadline = addDays(releaseDate, -marketingLeadTimeDays);
  const editCompletionDeadline = finalDeliveryDeadline;
  const editStartDate = addDays(editCompletionDeadline, -editingDays - reviewDays);
  const mediaReadyForEditorDate = editStartDate;
  const mediaTransferStartDate = addDays(mediaReadyForEditorDate, -mediaTransferDays);
  const filmingCompletionDeadline = mediaTransferStartDate;
  const filmingStartDeadline = addDays(filmingCompletionDeadline, -filmingDays - contingencyDays);

  return {
    finalDeliveryDeadline: toDateString(finalDeliveryDeadline),
    editCompletionDeadline: toDateString(editCompletionDeadline),
    editStartDate: toDateString(editStartDate),
    mediaReadyForEditorDate: toDateString(mediaReadyForEditorDate),
    mediaTransferStartDate: toDateString(mediaTransferStartDate),
    filmingCompletionDeadline: toDateString(filmingCompletionDeadline),
    filmingStartDeadline: toDateString(filmingStartDeadline),
    warnings
  };
}
