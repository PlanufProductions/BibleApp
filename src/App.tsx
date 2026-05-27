import { useEffect, useMemo, useRef, useState } from "react";
import { AppShell } from "./components/AppShell";
import { Field, QuestionField } from "./components/FormControls";
import { SpeechInput } from "./components/SpeechInput";
import { adaptiveQuestionSets } from "./data/adaptiveQuestionSets";
import { defaultRates } from "./data/defaultRates";
import { roundOneSections } from "./data/roundOneQuestions";
import { validationCategories, validationMatrix } from "./data/validationMatrix";
import { generateBudgetLines, getBudgetTotals } from "./engine/budgetEngine";
import { calculateBudgetTotals, reconciliationStatuses } from "./engine/equipmentReconciliationEngine";
import { buildExportPayload } from "./engine/exportEngine";
import {
  deriveScale,
  getNextRoundOneSection,
  getRoundOneCompletion,
  getRoundOneSection,
  getTriggeredAdaptiveSets,
  isQuestionRequired,
  isRoundOneSectionComplete,
  makeId,
  prettifyKey
} from "./engine/questionEngine";
import { runRoleOverloadChecks } from "./engine/roleOverloadEngine";
import { calculateSchedule } from "./engine/scheduleEngine";
import { runScenarioTests } from "./engine/scenarioEngine";
import {
  getMatchedValidationRules,
  getRiskFlags,
  getSafetyReviewEntries,
  validateExport
} from "./engine/validationEngine";
import { useAppState } from "./state/useAppState";
import {
  buildPlanufAuthEmail,
  createPlanufAuthUser,
  updatePlanufPassword,
  uploadIdeaMedia,
  uploadMarketingMedia,
  uploadProfileMedia
} from "./engine/firebaseBackend";
import type {
  AdaptiveState,
  AnswerMap,
  AnswerValue,
  AppState,
  BudgetPlan,
  ChatThread,
  EquipmentItem,
  Idea,
  IdeaStatus,
  MarketingPlan,
  MarketingContentPiece,
  Message,
  RateCostBasis,
  ReconciliationStatus,
  SafetyState,
  ScheduleItem,
  StaffProfile,
  SocialBudget,
  StaffProfileType,
  Supplier,
  User,
  UserRole
} from "./types";

function getCurrentPath(): string {
  if (window.location.hash.startsWith("#/")) return window.location.hash.slice(1);
  const pathname = window.location.pathname;
  if (
    window.location.protocol === "file:" ||
    window.location.protocol === "about:" ||
    window.location.protocol === "blob:" ||
    pathname.endsWith(".html") ||
    pathname === "/BibleApp" ||
    pathname === "/BibleApp/"
  ) {
    return "/";
  }
  return pathname || "/";
}

function shouldUseHashRouting(): boolean {
  return (
    window.location.protocol === "file:" ||
    window.location.protocol === "about:" ||
    window.location.protocol === "blob:" ||
    window.location.pathname.endsWith(".html") ||
    window.location.pathname.startsWith("/BibleApp")
  );
}

function usePath() {
  const [path, setPath] = useState(getCurrentPath());
  useEffect(() => {
    const onLocationChange = () => setPath(getCurrentPath());
    window.addEventListener("popstate", onLocationChange);
    window.addEventListener("hashchange", onLocationChange);
    return () => {
      window.removeEventListener("popstate", onLocationChange);
      window.removeEventListener("hashchange", onLocationChange);
    };
  }, []);
  return [path, setPath] as const;
}

function money(value: number): string {
  return new Intl.NumberFormat("en-GB", {
    style: "currency",
    currency: "GBP",
    maximumFractionDigits: 0
  }).format(value);
}

function getOrdinalSuffix(day: number): string {
  if (day >= 11 && day <= 13) return "th";
  const finalDigit = day % 10;
  if (finalDigit === 1) return "st";
  if (finalDigit === 2) return "nd";
  if (finalDigit === 3) return "rd";
  return "th";
}

function formatDate(value?: string): string {
  if (!value) return "Data unknown";
  if (value === "unsure") return "Unsure";

  const date = new Date(`${value}T12:00:00`);
  if (Number.isNaN(date.getTime())) return "Data unknown";

  const weekday = new Intl.DateTimeFormat("en-GB", { weekday: "long" }).format(date);
  const month = new Intl.DateTimeFormat("en-GB", { month: "long" }).format(date);
  const day = date.getDate();
  const year = date.getFullYear();
  return `${weekday}, ${day}${getOrdinalSuffix(day)} ${month} ${year}`;
}

function getMessageTargetIds(message: Message): string[] {
  return Array.from(new Set([message.toUserId, ...(message.toUserIds ?? [])].filter(Boolean)));
}

function isMessageTargetedTo(message: Message, userId: string): boolean {
  return getMessageTargetIds(message).includes(userId);
}

function getUserName(users: User[], userId: string): string {
  return users.find((user) => user.id === userId)?.displayName ?? "Unknown user";
}

function getThreadDisplayTitle(thread: ChatThread, state: AppState): string {
  if (thread.linkedEntityType === "idea") {
    return state.ideas.find((idea) => idea.id === thread.linkedEntityId)?.title ?? thread.title;
  }
  if (thread.linkedEntityType === "budget") {
    return state.budgets.find((budget) => budget.id === thread.linkedEntityId)?.title ?? thread.title;
  }
  if (thread.linkedEntityType === "schedule") {
    return state.scheduleItems.find((item) => item.id === thread.linkedEntityId)?.title ?? thread.title;
  }
  return thread.title;
}

const pronounOptions = ["He/him", "She/her", "They/them", "He/they", "She/they", "Use name only", "Other"];
const profileTypeOptions: Array<{ value: StaffProfileType; label: string }> = [
  { value: "staff", label: "Staff" },
  { value: "contractor", label: "Contractor" },
  { value: "supplier", label: "Supplier" },
  { value: "editor", label: "Editor" },
  { value: "crew", label: "Crew" }
];
const keyAllergenOptions = [
  "Celery",
  "Cereals Containing Gluten",
  "Crustaceans",
  "Eggs",
  "Fish",
  "Lupin",
  "Milk",
  "Molluscs",
  "Mustard",
  "Peanuts",
  "Sesame",
  "Soya",
  "Sulphur Dioxide/Sulphites",
  "Tree Nuts"
];
const dietaryRequirementOptions = [
  "Vegetarian",
  "Vegan",
  "Gluten-Free",
  "Lactose Intolerant",
  "Dairy-Free",
  "Nut-Free",
  "Halal",
  "Kosher",
  "Pescatarian",
  "No Pork",
  "No Beef",
  "Low Sugar"
];
const medicalDetailOptions = [
  "Epilepsy/Seizures",
  "Narcolepsy",
  "Migraine/Severe Headaches",
  "Asthma/Breathing Issues",
  "Diabetes/Blood Sugar",
  "Heart/Circulation Condition",
  "Mobility Support Needed",
  "Chronic Pain",
  "Anxiety/Panic",
  "Stress Sensitivity",
  "Depression/Low Mood",
  "Sensory Sensitivity",
  "Medication Timing",
  "Fatigue/Rest Breaks"
];

const reconciliationStatusLabels: Record<ReconciliationStatus, string> = {
  owned_by_planuf: "Owned By Planuf",
  supplied_by_contributor: "Supplied By Contractor",
  hire_required: "Rented",
  purchase_required: "Purchase Required",
  company_investment_request: "Company Investment Request",
  production_budget_required: "Production Budget Required",
  not_approved: "Not Approved",
  alternative_supplied: "Alternative Supplied"
};
const equipmentOwnershipOptions: ReconciliationStatus[] = [
  "owned_by_planuf",
  "supplied_by_contributor",
  "hire_required"
];
const releaseCadenceOptions = [
  "One-off / special",
  "Weekly release",
  "Fortnightly release",
  "Monthly release",
  "Custom interval"
];
const socialPlatforms = ["Instagram", "TikTok", "YouTube Shorts"] as const;
const socialFrequencyOptions = ["Daily", "Every other day", "Weekly", "Fortnightly", "Monthly"] as const;
const scheduleOverlayOptions = ["Both", "Productions", "Marketing"] as const;
const rateCostBasisOptions: RateCostBasis[] = ["Per day", "Total hire", "Purchase"];
const addCategoryOption = "Add new category...";
const defaultProductionColor = "#EE6352";
const defaultMarketingColor = "#59CD90";
const weekdayInitials = ["S", "M", "T", "W", "T", "F", "S"];
const monthNames = Array.from({ length: 12 }, (_, monthIndex) =>
  new Intl.DateTimeFormat("en-GB", { month: "long" }).format(new Date(2026, monthIndex, 1))
);
const monthShortNames = Array.from({ length: 12 }, (_, monthIndex) =>
  new Intl.DateTimeFormat("en-GB", { month: "short" }).format(new Date(2026, monthIndex, 1))
);

type ProfileNameFields = Partial<
  Pick<
    StaffProfile,
    "displayName" | "nickname" | "preferredName" | "legalFirstName" | "legalMiddleNames" | "legalLastName"
  >
>;

function getProfileDisplayName(profile: ProfileNameFields): string {
  const legalName = [profile.legalFirstName, profile.legalLastName].filter(Boolean).join(" ").trim();
  return (
    profile.nickname?.trim() ||
    legalName ||
    profile.displayName?.trim() ||
    ""
  );
}

function getProfileLegalName(profile: Partial<StaffProfile>): string {
  return [profile.legalFirstName, profile.legalMiddleNames, profile.legalLastName]
    .filter(Boolean)
    .join(" ")
    .trim();
}

function getProfilePronouns(profile: Partial<StaffProfile>): string {
  return profile.pronouns === "Other" ? profile.pronounsOther?.trim() ?? "" : profile.pronouns ?? "";
}

function getReconciliationStatusLabel(status: ReconciliationStatus): string {
  return reconciliationStatusLabels[status] ?? prettifyKey(status);
}

function getReleaseIntervalDays(schedule: Partial<ScheduleItem>): number {
  if ((schedule.episodeCount ?? 1) <= 1 || schedule.releaseCadence === "One-off / special") return 0;
  if (schedule.releaseCadence === "Fortnightly release") return 14;
  if (schedule.releaseCadence === "Monthly release") return 28;
  if (schedule.releaseCadence === "Custom interval") return Math.max(1, Number(schedule.releaseIntervalDays) || 7);
  return Math.max(1, Number(schedule.releaseIntervalDays) || 7);
}

function getReleasePatternLabel(schedule: Partial<ScheduleItem>): string {
  const episodeCount = Math.max(1, Number(schedule.episodeCount) || 1);
  const cadence = schedule.releaseCadence ?? (episodeCount > 1 ? "Weekly release" : "One-off / special");
  const intervalDays = getReleaseIntervalDays(schedule);
  if (cadence === "Custom interval") {
    const intervalText = intervalDays === 1 ? "every 1 day" : `every ${intervalDays} days`;
    return episodeCount > 1 ? `${episodeCount} episodes / Custom interval - ${intervalText}` : `Custom interval - ${intervalText}`;
  }
  return episodeCount > 1 ? `${episodeCount} episodes / ${cadence}` : cadence;
}

function addDaysToDate(value: string, days: number): string {
  const date = new Date(`${value}T12:00:00`);
  date.setDate(date.getDate() + days);
  return toDateInputValue(date);
}

type ScheduleOccurrence = {
  id: string;
  date: string;
  episodeNumber: number;
  schedule: ScheduleItem;
};

function getScheduleOccurrences(schedule: ScheduleItem): ScheduleOccurrence[] {
  if (!schedule.releaseDate) return [];
  const intervalDays = getReleaseIntervalDays(schedule);
  const episodeTotal = Math.max(1, Number(schedule.episodeCount) || 1);
  const occurrenceTotal = intervalDays === 0 ? 1 : episodeTotal;
  return Array.from({ length: occurrenceTotal }, (_, index) => ({
    id: `${schedule.id}-episode-${index + 1}`,
    date: addDaysToDate(schedule.releaseDate ?? "", index * intervalDays),
    episodeNumber: index + 1,
    schedule
  }));
}

type MarketingOccurrence = {
  id: string;
  date: string;
  postNumber: number;
  plan: MarketingPlan;
};

function getMarketingIntervalDays(frequency: string): number {
  if (frequency === "Every other day") return 2;
  if (frequency === "Weekly") return 7;
  if (frequency === "Fortnightly") return 14;
  if (frequency === "Monthly") return 30;
  return 1;
}

function getMarketingOccurrences(plan: MarketingPlan): MarketingOccurrence[] {
  if (!plan.startDate) return [];
  const intervalDays = getMarketingIntervalDays(plan.frequency);
  const runDays = Math.max(1, Number(plan.runDays) || 1);
  const postsPerDay = Math.max(1, Number(plan.postsPerDay) || 1);
  const occurrences: MarketingOccurrence[] = [];
  let postNumber = 1;
  for (let offset = 0; offset < runDays; offset += intervalDays) {
    const date = addDaysToDate(plan.startDate, offset);
    for (let slot = 0; slot < postsPerDay; slot += 1) {
      occurrences.push({
        id: `${plan.id}-post-${postNumber}`,
        date,
        postNumber,
        plan
      });
      postNumber += 1;
    }
  }
  return occurrences;
}

function getMarketingContentPieceCount(plan: MarketingPlan): number {
  return getMarketingOccurrences(plan).length;
}

function getMarketingPlacementCount(plan: MarketingPlan): number {
  return getMarketingContentPieceCount(plan) * Math.max(1, plan.platforms.length || 1);
}

function getMarketingContentPieces(plan: MarketingPlan): MarketingContentPiece[] {
  const requiredCount = getMarketingContentPieceCount(plan);
  const existing = plan.contentPieces ?? [];
  return Array.from({ length: requiredCount }, (_, index) => {
    const pieceNumber = index + 1;
    return existing.find((piece) => piece.pieceNumber === pieceNumber) ?? {
      id: makeId("content-piece"),
      pieceNumber,
      title: `Content Piece ${pieceNumber}`,
      description: "",
      attachments: []
    };
  });
}

function getDateForMonthDay(year: number, monthIndex: number, day: number): string | null {
  const date = new Date(year, monthIndex, day, 12);
  if (date.getMonth() !== monthIndex) return null;
  return toDateInputValue(date);
}

function getYearPlannerHeaderLabel(index: number): string {
  return ["M", "T", "W", "T", "F", "S", "S"][index % 7];
}

function getYearPlannerCells(year: number, monthIndex: number): Array<{ id: string; date?: string; day?: number }> {
  const firstDay = new Date(year, monthIndex, 1);
  const leadingBlanks = (firstDay.getDay() + 6) % 7;
  const daysInMonth = new Date(year, monthIndex + 1, 0).getDate();
  return Array.from({ length: 37 }, (_, index) => {
    const day = index - leadingBlanks + 1;
    if (day < 1 || day > daysInMonth) return { id: `blank-${monthIndex}-${index}` };
    return {
      id: `${monthIndex}-${day}`,
      date: toDateInputValue(new Date(year, monthIndex, day, 12)),
      day
    };
  });
}

function getPortraitYearSlots(year: number): Array<{ slotIndex: number; weekday: string; monthCells: Array<{ monthIndex: number; cell: { id: string; date?: string; day?: number } }> }> {
  return Array.from({ length: 37 }, (_, slotIndex) => ({
    slotIndex,
    weekday: getYearPlannerHeaderLabel(slotIndex),
    monthCells: monthNames.map((_, monthIndex) => ({
      monthIndex,
      cell: getYearPlannerCells(year, monthIndex)[slotIndex] ?? { id: `blank-${monthIndex}-${slotIndex}` }
    }))
  }));
}

function getIdeaAutoStatus(idea: Idea, state: AppState): IdeaStatus {
  if (idea.linkedScheduleItemId || state.scheduleItems.some((item) => item.linkedIdeaId === idea.id)) return "Scheduled";
  const linkedBudget = state.budgets.find((budget) => budget.id === idea.linkedBudgetId || budget.ideaId === idea.id);
  if (linkedBudget) {
    if (linkedBudget.status === "approved" || linkedBudget.status === "greenlit") return "Approved for scheduling";
    if (linkedBudget.lockedSnapshot || linkedBudget.status === "completed") return "Budget completed";
    return "Budget in progress";
  }
  if (idea.conceptDescription.trim().length >= 10) return "Ready for budget";
  return "Draft idea";
}

function getMentionQueryAtCursor(body: string, cursor: number): { query: string; start: number } | null {
  const beforeCursor = body.slice(0, cursor);
  const match = beforeCursor.match(/(?:^|\s)@([A-Za-z0-9 ._-]*)$/);
  if (!match) return null;
  return {
    query: match[1].toLowerCase(),
    start: beforeCursor.lastIndexOf("@")
  };
}

function insertMentionAtCursor(
  body: string,
  cursor: number,
  displayName: string
): { body: string; cursor: number } {
  const mention = getMentionQueryAtCursor(body, cursor);
  const replacement = `@${displayName} `;
  if (!mention) {
    const prefix = `${body}${body.endsWith(" ") || !body ? "" : " "}`;
    return { body: `${prefix}${replacement}`, cursor: prefix.length + replacement.length };
  }
  const nextBody = `${body.slice(0, mention.start)}${replacement}${body.slice(cursor)}`;
  return { body: nextBody, cursor: mention.start + replacement.length };
}

function getMentionedUserIds(body: string, users: User[]): string[] {
  const lowerBody = body.toLowerCase();
  return users
    .filter((user) => lowerBody.includes(`@${user.displayName.toLowerCase()}`))
    .map((user) => user.id);
}

function titleCase(text: string): string {
  return text
    .split(/\s+/)
    .filter(Boolean)
    .map((word) => `${word[0]?.toUpperCase() ?? ""}${word.slice(1).toLowerCase()}`)
    .join(" ");
}

function suggestIdeaTitle(conceptDescription: string): string {
  const firstSentence =
    conceptDescription
      .replace(/\s+/g, " ")
      .trim()
      .split(/[.!?]/)
      .find((part) => part.trim().length > 0)
      ?.trim() ?? "Untitled Production";
  const words = firstSentence
    .replace(/[^A-Za-z0-9 '&-]+/g, "")
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 7);
  return `${titleCase(words.join(" ") || "Untitled Production")} (placeholder)`;
}

type IdeaDraft = Pick<
  Idea,
  "title" | "shortPitch" | "conceptDescription" | "productionFormat" | "intendedReleaseChannel" | "marketingStrategy" | "notes"
>;

function makeBlankIdeaDraft(): IdeaDraft {
  return {
    title: "",
    shortPitch: "",
    conceptDescription: "",
    productionFormat: "Studio video episode",
    intendedReleaseChannel: "YouTube - free public release",
    marketingStrategy: "Growth strategy",
    notes: ""
  };
}

function clipText(text: string, maxLength: number): string {
  const cleanText = text.replace(/\s+/g, " ").trim();
  if (cleanText.length <= maxLength) return cleanText;
  const clipped = cleanText.slice(0, maxLength).replace(/\s+\S*$/, "").trim();
  return `${clipped || cleanText.slice(0, maxLength).trim()}...`;
}

function createIdeaRecordFromDraft(draft: IdeaDraft, currentUser: User): Idea | null {
  if (draft.conceptDescription.trim().length < 10) return null;
  const now = new Date().toISOString();
  return {
    id: makeId("idea"),
    ...draft,
    title: draft.title.trim() || suggestIdeaTitle(draft.conceptDescription),
    shortPitch: draft.shortPitch.trim(),
    conceptDescription: draft.conceptDescription.trim(),
    notes: draft.notes.trim(),
    ownerId: currentUser.id,
    status: "Draft idea",
    createdAt: now,
    updatedAt: now
  };
}

function buildIdeaDraftFromMessages(messages: Message[], users: User[], threadTitle: string): IdeaDraft {
  const orderedMessages = [...messages]
    .filter((message) => message.body.trim())
    .sort((a, b) => a.createdAt.localeCompare(b.createdAt));
  if (orderedMessages.length === 0) return makeBlankIdeaDraft();

  const messageText = orderedMessages.map((message) => message.body.trim()).join(" ");
  const conversation = orderedMessages
    .map((message) => `${getUserName(users, message.fromUserId)}: ${message.body.trim()}`)
    .join("\n");

  return {
    ...makeBlankIdeaDraft(),
    title: suggestIdeaTitle(messageText),
    shortPitch: clipText(messageText, 160),
    conceptDescription: `Idea captured from message thread "${threadTitle}".\n\n${conversation}`,
    notes: `Created from internal chat on ${formatDate(getTodayDateValue())}. Review and refine before budgeting.`
  };
}

function toNumber(value: AnswerValue, fallback: number): number {
  const numberValue = Number(value);
  return Number.isFinite(numberValue) && numberValue > 0 ? numberValue : fallback;
}

function toDateInputValue(date: Date): string {
  return date.toISOString().slice(0, 10);
}

function getTodayDateValue(): string {
  return toDateInputValue(new Date());
}

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(file);
  });
}

function getAttachmentSource(attachment: { downloadUrl?: string; dataUrl?: string }): string {
  return attachment.downloadUrl ?? attachment.dataUrl ?? "";
}

function getDisplayInitials(displayName: string): string {
  return displayName
    .split(/\s+/)
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

function getProfileImageSource(profile?: StaffProfile): string {
  return profile?.profileImageDownloadUrl ?? profile?.profileImageDataUrl ?? "";
}

type CalendarDay = { id: string; day: number; date: string };
type CalendarBlank = { id: string; blank: true };

function getMonthDays(year: number, monthIndex: number): Array<CalendarDay | CalendarBlank> {
  const firstDay = new Date(year, monthIndex, 1);
  const daysInMonth = new Date(year, monthIndex + 1, 0).getDate();
  const leadingBlanks = (firstDay.getDay() + 6) % 7;
  return [
    ...Array.from({ length: leadingBlanks }, (_, index) => ({ id: `blank-${monthIndex}-${index}`, blank: true as const })),
    ...Array.from({ length: daysInMonth }, (_, index) => {
      const day = index + 1;
      const date = toDateInputValue(new Date(year, monthIndex, day, 12));
      return { id: date, day, date };
    })
  ];
}

function cloneBudgetWithRuleState(budget: BudgetPlan): BudgetPlan {
  const initialSets = getTriggeredAdaptiveSets(budget.answers);
  const initialRules = getMatchedValidationRules(budget.answers);
  const initialLines = generateBudgetLines(budget.answers, initialSets, initialRules, budget.equipmentReconciliation);
  const triggeredSets = getTriggeredAdaptiveSets(budget.answers, {
    hasEquipmentBudgetLines: initialLines.some((line) => line.isEquipment)
  });
  const matchedRules = getMatchedValidationRules(budget.answers);
  const budgetLines = generateBudgetLines(
    budget.answers,
    triggeredSets,
    matchedRules,
    budget.equipmentReconciliation
  );
  const adaptiveStates = { ...budget.adaptiveStates };
  triggeredSets.forEach((set) => {
    adaptiveStates[set.id] = adaptiveStates[set.id] ?? "not_started";
  });
  return {
    ...budget,
    adaptiveStates,
    budgetLines,
    updatedAt: new Date().toISOString()
  };
}

function makeBlankBudget(currentUser: User, idea?: Idea): BudgetPlan {
  const now = new Date().toISOString();
  return {
    id: makeId("budget"),
    ideaId: idea?.id,
    title: idea?.title ?? "Untitled production budget",
    status: "draft",
    answers: {
      productionTitle: idea?.title ?? "",
      productionFormat: idea?.productionFormat ?? "",
      productionSummary: idea?.conceptDescription ?? "",
      mainReleaseChannel: idea?.intendedReleaseChannel ?? "",
      marketingClipStrategy: idea?.marketingStrategy ?? "",
      projectLead: currentUser.displayName
    },
    adaptiveAnswers: {},
    adaptiveStates: {},
    safetyReview: {},
    equipmentReconciliation: {},
    budgetLines: [],
    roleChecksComplete: false,
    equipmentReviewComplete: false,
    skippedReviewComplete: false,
    contingencyIncluded: true,
    createdAt: now,
    updatedAt: now
  };
}


function makeIdeaFromBudgetDescription(budget: BudgetPlan, currentUser: User, description: string): Idea {
  const now = new Date().toISOString();
  const title = String(budget.answers.productionTitle || budget.title || suggestIdeaTitle(description)).trim();
  return {
    id: makeId("idea"),
    title: title || suggestIdeaTitle(description),
    shortPitch: clipText(description, 160),
    conceptDescription: description.trim(),
    productionFormat: String(budget.answers.productionFormat || "Production idea"),
    intendedReleaseChannel: String(budget.answers.mainReleaseChannel || "Release channel to confirm"),
    marketingStrategy: String(budget.answers.marketingClipStrategy || "Marketing strategy to confirm"),
    ownerId: currentUser.id,
    status: "Budget in progress",
    notes: `Generated at the end of budget creation on ${formatDate(getTodayDateValue())}.`,
    linkedBudgetId: budget.id,
    createdAt: now,
    updatedAt: now
  };
}

function ButtonLink({
  children,
  to,
  onNavigate,
  variant = "secondary"
}: {
  children: React.ReactNode;
  to: string;
  onNavigate: (path: string) => void;
  variant?: "primary" | "secondary" | "ghost";
}) {
  return (
    <button className={variant} type="button" onClick={() => onNavigate(to)}>
      {children}
    </button>
  );
}

function EmptyState({ title, body }: { title: string; body: string }) {
  return (
    <div className="empty-state">
      <strong>{title}</strong>
      <p>{body}</p>
    </div>
  );
}

function App() {
  const { state, setState, currentUser, saveStatus, authReady, authUser, login, logout } = useAppState();
  const [path, setPath] = usePath();
  const [dismissedNotificationIds, setDismissedNotificationIds] = useState<string[]>([]);
  const currentProfile = useMemo(
    () => state.profiles.find((profile) => profile.id === currentUser.profileId),
    [currentUser.profileId, state.profiles]
  );
  const unreadMessages = useMemo(
    () =>
      state.messages.filter(
        (message) => isMessageTargetedTo(message, currentUser.id) && message.status !== "read"
      ),
    [currentUser.id, state.messages]
  );
  const latestUnread = unreadMessages.find((message) => !dismissedNotificationIds.includes(message.id));

  useEffect(() => {
    const orientation = window.screen?.orientation as (ScreenOrientation & { lock?: (orientation: string) => Promise<void> }) | undefined;
    if (orientation?.lock) {
      void orientation.lock("portrait").catch(() => undefined);
    }
  }, []);

  function navigate(nextPath: string) {
    if (shouldUseHashRouting()) {
      window.location.hash = nextPath;
    } else {
      window.history.pushState({}, "", nextPath);
    }
    setPath(nextPath);
  }

  function updateBudget(budgetId: string, updater: (budget: BudgetPlan) => BudgetPlan) {
    setState((current) => ({
      ...current,
      budgets: current.budgets.map((budget) =>
        budget.id === budgetId ? cloneBudgetWithRuleState(updater(budget)) : budget
      )
    }));
  }

  function setActiveBudget(budgetId: string) {
    setState((current) => ({ ...current, activeBudgetId: budgetId }));
  }

  function startBudgetForIdea(ideaId: string) {
    const idea = state.ideas.find((item) => item.id === ideaId);
    if (!idea) return;
    const existingBudget = state.budgets.find((budget) => budget.id === idea.linkedBudgetId);
    if (existingBudget) {
      setActiveBudget(existingBudget.id);
      navigate(`/budget/summary/${existingBudget.id}`);
      return;
    }
    const budget = makeBlankBudget(currentUser, idea);
    const prepared = cloneBudgetWithRuleState(budget);
    setState((current) => ({
      ...current,
      activeBudgetId: prepared.id,
      budgets: [...current.budgets, prepared],
      ideas: current.ideas.map((item) =>
        item.id === ideaId
          ? {
              ...item,
              status: "Budget in progress",
              linkedBudgetId: prepared.id,
              updatedAt: new Date().toISOString()
            }
          : item
      )
    }));
    navigate("/budget/intake/R1-S1");
  }

  function createScheduleFromIdea(ideaId: string) {
    const idea = state.ideas.find((item) => item.id === ideaId);
    const budget = state.budgets.find((item) => item.id === idea?.linkedBudgetId);
    if (!idea || !budget) {
      navigate("/schedule");
      return;
    }
    const schedule: ScheduleItem = {
      id: makeId("schedule"),
      linkedIdeaId: idea.id,
      linkedBudgetId: budget.id,
      title: idea.title,
      releaseChannel: idea.intendedReleaseChannel,
      episodeCount: toNumber(budget.answers.episodeCount, 1),
      releaseCadence: toNumber(budget.answers.episodeCount, 1) > 1 ? "Weekly release" : "One-off / special",
      releaseIntervalDays: toNumber(budget.answers.episodeCount, 1) > 1 ? 7 : 0,
      scheduleColor: defaultProductionColor,
      runtimeMinutes: toNumber(budget.answers.runtimeMinutes, 20),
      editorId: state.editorProfiles[0]?.id,
      filmingDays: toNumber(budget.answers.filmingDays, 1),
      calculatedDates: { warnings: ["Data unknown: release date"] },
      unknownDataWarnings: ["Data unknown: release date"],
      notes: ""
    };
    setState((current) => ({
      ...current,
      scheduleItems: [...current.scheduleItems, schedule],
      ideas: current.ideas.map((item) =>
        item.id === ideaId
          ? {
              ...item,
              status: "Scheduled",
              linkedScheduleItemId: schedule.id,
              updatedAt: new Date().toISOString()
            }
          : item
      )
    }));
    navigate(`/schedule/${schedule.id}`);
  }

  function switchUser(userId: string) {
    setState((current) => ({ ...current, currentUserId: userId }));
    setDismissedNotificationIds([]);
  }

  function updateCurrentProfile(updates: Partial<StaffProfile>) {
    const now = new Date().toISOString();
    setState((current) => ({
      ...current,
      profiles: current.profiles.map((profile) =>
        profile.id === currentUser.profileId ? { ...profile, ...updates, updatedAt: now } : profile
      ),
      users: current.users.map((user) =>
        user.id === currentUser.id && updates.displayName
          ? { ...user, displayName: updates.displayName }
          : user
      )
    }));
  }

  async function changeCurrentPassword(password: string) {
    await updatePlanufPassword(password);
    setState((current) => ({
      ...current,
      users: current.users.map((user) =>
        user.id === currentUser.id
          ? {
              ...user,
              passwordResetRequired: false,
              passwordUpdatedAt: new Date().toISOString()
            }
          : user
      )
    }));
  }

  async function uploadCurrentProfileImage(files: FileList | null) {
    const file = files?.[0];
    if (!file) return;
    const attachmentId = makeId("profile-media");
    let storagePath: string | undefined;
    let downloadUrl: string | undefined;
    let dataUrl: string | undefined;
    try {
      const uploaded = await uploadProfileMedia(currentUser.id, attachmentId, file);
      storagePath = uploaded.storagePath;
      downloadUrl = uploaded.downloadUrl;
    } catch (error) {
      console.error("Profile image Firebase upload failed; keeping local fallback preview.", error);
      dataUrl = await readFileAsDataUrl(file);
    }
    updateCurrentProfile({
      profileImageName: file.name,
      profileImageMimeType: file.type,
      profileImageSizeBytes: file.size,
      profileImageStoragePath: storagePath,
      profileImageDownloadUrl: downloadUrl,
      profileImageDataUrl: dataUrl
    });
  }

  function markMessageRead(messageId: string) {
    setState((current) => ({
      ...current,
      messages: current.messages.map((message) =>
        message.id === messageId
          ? { ...message, status: "read", readAt: new Date().toISOString() }
          : message
      )
    }));
  }

  const page = renderPage({
    path,
    state,
    currentUser,
    navigate,
    setState,
    updateBudget,
    setActiveBudget,
    startBudgetForIdea,
    createScheduleFromIdea
  });

  return (
    <AppShell
      path={path}
      currentUser={currentUser}
      currentProfile={currentProfile}
      users={state.users}
      unreadCount={unreadMessages.length}
      saveStatus={saveStatus}
      authReady={authReady}
      authUser={authUser}
      onLogin={login}
      onLogout={logout}
      onNavigate={navigate}
      onSwitchUser={switchUser}
      onUpdateProfile={updateCurrentProfile}
      onUploadOwnProfileImage={uploadCurrentProfileImage}
      onChangePassword={changeCurrentPassword}
    >
      {latestUnread ? (
        <MessageToast
          message={latestUnread}
          mentioned={latestUnread.mentionedUserIds?.includes(currentUser.id) ?? false}
          senderName={state.users.find((user) => user.id === latestUnread.fromUserId)?.displayName ?? "Planuf"}
          onOpen={() => {
            navigate(`/messages/${latestUnread.threadId}`);
            setDismissedNotificationIds((ids) => [...ids, latestUnread.id]);
          }}
          onMarkRead={() => {
            markMessageRead(latestUnread.id);
            setDismissedNotificationIds((ids) => [...ids, latestUnread.id]);
          }}
          onDismiss={() => setDismissedNotificationIds((ids) => [...ids, latestUnread.id])}
        />
      ) : null}
      {page}
    </AppShell>
  );
}

function MessageToast({
  message,
  mentioned,
  senderName,
  onOpen,
  onMarkRead,
  onDismiss
}: {
  message: Message;
  mentioned: boolean;
  senderName: string;
  onOpen: () => void;
  onMarkRead: () => void;
  onDismiss: () => void;
}) {
  return (
    <div className="message-toast" role="status">
      <div>
        <strong>{mentioned ? `You were mentioned by ${senderName}` : `New internal message from ${senderName}`}</strong>
        <p>{message.body}</p>
      </div>
      <div className="button-strip">
        <button type="button" onClick={onOpen}>
          Open
        </button>
        <button type="button" onClick={onMarkRead}>
          Mark Read
        </button>
        <button type="button" onClick={onDismiss}>
          Dismiss
        </button>
      </div>
    </div>
  );
}

interface PageContext {
  path: string;
  state: AppState;
  currentUser: User;
  navigate: (path: string) => void;
  setState: (updater: (current: AppState) => AppState) => void;
  updateBudget: (budgetId: string, updater: (budget: BudgetPlan) => BudgetPlan) => void;
  setActiveBudget: (budgetId: string) => void;
  startBudgetForIdea: (ideaId: string) => void;
  createScheduleFromIdea: (ideaId: string) => void;
}

function renderPage(context: PageContext) {
  const { path } = context;
  if (path === "/") return <HomePage {...context} />;
  if (path === "/ideas") return <IdeasPage {...context} />;
  if (path.startsWith("/ideas/")) return <IdeaDetailPage {...context} ideaId={path.split("/")[2]} />;
  if (path === "/budget") return <BudgetListPage {...context} />;
  if (path === "/marketing") return <MarketingPage {...context} />;
  if (path.startsWith("/marketing/")) return <MarketingDetailPage {...context} marketingId={path.split("/")[2]} />;
  if (path === "/budget/new") return <BudgetNewPage {...context} />;
  if (path.startsWith("/budget/social-new")) return <SocialBudgetNewPage {...context} />;
  if (path.startsWith("/budget/intake/")) {
    return <BudgetIntakePage {...context} sectionId={path.split("/")[3]} />;
  }
  if (path.startsWith("/budget/adaptive/")) {
    return <BudgetAdaptivePage {...context} setId={path.split("/")[3]} />;
  }
  if (path === "/budget/safety-review") return <BudgetSafetyPage {...context} />;
  if (path.startsWith("/budget/summary")) return <BudgetSummaryPage {...context} budgetId={path.split("/")[3]} />;
  if (path.startsWith("/budget/detail")) return <BudgetDetailPage {...context} budgetId={path.split("/")[3]} />;
  if (path === "/schedule") return <SchedulePage {...context} />;
  if (path.startsWith("/schedule/")) return <ScheduleDetailPage {...context} scheduleId={path.split("/")[2]} />;
  if (path === "/messages") return <MessagesPage {...context} />;
  if (path.startsWith("/messages/")) return <MessagesPage {...context} threadId={path.split("/")[2]} />;
  if (path === "/admin") return <AdminPage {...context} />;
  if (path === "/admin/users") return <AdminUsersPage {...context} />;
  if (path === "/admin/rates") return <AdminRatesPage {...context} />;
  if (path === "/admin/equipment") return <AdminEquipmentPage {...context} />;
  if (path === "/admin/suppliers") return <AdminSuppliersPage {...context} />;
  if (path === "/admin/scheduling-defaults") return <AdminSchedulingPage {...context} />;
  if (path === "/dev/validation") return <DevValidationPage />;
  return <HomePage {...context} />;
}

function HomePage({ state, currentUser, setState, navigate }: PageContext) {
  const [creating, setCreating] = useState(false);
  const [draft, setDraft] = useState<IdeaDraft>(() => makeBlankIdeaDraft());
  const conceptReady = draft.conceptDescription.trim().length >= 10;
  const suggestedTitle = draft.title.trim() ? "" : suggestIdeaTitle(draft.conceptDescription);
  const scheduledReleases = state.scheduleItems
    .flatMap((item) => getScheduleOccurrences(item))
    .filter((occurrence) => occurrence.date)
    .sort((a, b) => a.date.localeCompare(b.date));
  const upcoming = scheduledReleases.slice(0, 4);
  const budgetsInProgress = state.budgets.filter((budget) =>
    ["draft", "in_review"].includes(budget.status)
  );
  const ideasAwaitingBudgets = state.ideas.filter((idea) => !idea.linkedBudgetId);

  function createIdea() {
    const idea = createIdeaRecordFromDraft(draft, currentUser);
    if (!idea) return;
    setState((current) => ({ ...current, ideas: [idea, ...current.ideas] }));
    setDraft(makeBlankIdeaDraft());
    setCreating(false);
  }

  return (
    <section className="page-stack home-page">
      <div className="hero-panel home-hero-panel">
        <div className="home-hero-copy">
          <p className="eyeless-label">Planuf Productions</p>
          <h2><span>A Good Plan</span><span>Ends In Fun</span></h2>
        </div>
        <div className="hero-metrics home-metrics">
          <button type="button" onClick={() => navigate("/ideas")}>
            <strong>{state.ideas.length}</strong>
            Ideas
          </button>
          <button type="button" onClick={() => navigate("/budget")}>
            <strong>{budgetsInProgress.length}</strong>
            Budgets in progress
          </button>
          <button type="button" onClick={() => navigate("/")}>
            <strong>{upcoming.length}</strong>
            Upcoming releases
          </button>
        </div>
      </div>

      <ScheduleWorkspace state={state} setState={setState} navigate={navigate} showHeader={false} />

      <div className="dashboard-grid home-dashboard-grid">
        <Panel title="Scheduled releases in date order">
          <ItemList
            items={scheduledReleases.slice(0, 8).map((occurrence) => ({
              id: occurrence.id,
              title:
                (occurrence.schedule.episodeCount ?? 1) > 1
                  ? `${occurrence.schedule.title} - Episode ${occurrence.episodeNumber}`
                  : occurrence.schedule.title,
              meta: `${formatDate(occurrence.date)} / ${occurrence.schedule.releaseChannel ?? "Release channel unknown"}`,
              onClick: () => navigate(`/schedule/${occurrence.schedule.id}`)
            }))}
          />
        </Panel>
        <Panel title="Ideas awaiting budgets">
          <div className="panel-actions-top">
            <button className="primary" type="button" onClick={() => setCreating(true)}>
              Create New Idea
            </button>
          </div>
          <ItemList
            items={ideasAwaitingBudgets.slice(0, 8).map((idea) => ({
              id: idea.id,
              title: idea.title,
              meta: getIdeaAutoStatus(idea, state),
              onClick: () => navigate(`/ideas/${idea.id}`)
            }))}
          />
        </Panel>
      </div>

      {creating ? (
        <div className="modal-backdrop" role="presentation">
          <section className="modal-window" role="dialog" aria-modal="true" aria-labelledby="home-create-idea-title">
            <div className="modal-header">
              <h3 id="home-create-idea-title">Create Idea</h3>
              <CloseIconButton onClick={() => setCreating(false)} />
            </div>
            <div className="form-grid">
              <Field
                label="Title"
                value={draft.title}
                onChange={(value) => setDraft({ ...draft, title: String(value) })}
                help={suggestedTitle && conceptReady ? `Suggested title: ${suggestedTitle}` : "Optional. A placeholder title will be suggested from the concept."}
              />
              <Field
                label="Short pitch"
                value={draft.shortPitch}
                onChange={(value) => setDraft({ ...draft, shortPitch: String(value) })}
              />
              <Field
                label="Concept description"
                type="textarea"
                required
                value={draft.conceptDescription}
                onChange={(value) => setDraft({ ...draft, conceptDescription: String(value) })}
                help="At least 10 characters are needed to create an idea."
              />
              <Field
                label="Production format"
                type="select"
                value={draft.productionFormat}
                options={[
                  "Studio video episode",
                  "Sketch/comedy video",
                  "Documentary/interview",
                  "Live event recording",
                  "Promotional video",
                  "Trailer/teaser",
                  "Social campaign",
                  "Audio-first production with video assets",
                  "Other / unsure"
                ]}
                onChange={(value) => setDraft({ ...draft, productionFormat: String(value) })}
              />
              <Field
                label="Intended release channel"
                value={draft.intendedReleaseChannel}
                onChange={(value) => setDraft({ ...draft, intendedReleaseChannel: String(value) })}
              />
              <Field
                label="Marketing strategy"
                value={draft.marketingStrategy}
                onChange={(value) => setDraft({ ...draft, marketingStrategy: String(value) })}
              />
              <Field
                label="Notes"
                type="textarea"
                value={draft.notes}
                onChange={(value) => setDraft({ ...draft, notes: String(value) })}
              />
            </div>
            <div className="action-row">
              <button className="primary" type="button" disabled={!conceptReady} onClick={createIdea}>
                Create Idea
              </button>
              <span className="inline-hint">
                {conceptReady ? "Ready to create." : "Add at least 10 characters to the concept description."}
              </span>
            </div>
          </section>
        </div>
      ) : null}
    </section>
  );
}

function Panel({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="panel">
      <div className="panel-header">
        <h3>{title}</h3>
      </div>
      {children}
    </section>
  );
}

function ItemList({
  items
}: {
  items: Array<{ id: string; title: string; meta: string; onClick: () => void }>;
}) {
  if (items.length === 0) return <EmptyState title="Nothing here yet" body="Create a record to start filling this area." />;
  return (
    <div className="item-list">
      {items.map((item) => (
        <button key={item.id} type="button" onClick={item.onClick}>
          <strong>{item.title}</strong>
          <span>{item.meta}</span>
        </button>
      ))}
    </div>
  );
}

function CloseIconButton({ onClick, label = "Close" }: { onClick: () => void; label?: string }) {
  return (
    <button className="icon-close" type="button" aria-label={label} title={label} onClick={onClick}>
      <span aria-hidden="true" />
    </button>
  );
}

function IdeasPage({ state, currentUser, setState, navigate }: PageContext) {
  const [creating, setCreating] = useState(false);
  const [draft, setDraft] = useState<IdeaDraft>(() => makeBlankIdeaDraft());
  const conceptReady = draft.conceptDescription.trim().length >= 10;
  const suggestedTitle = draft.title.trim() ? "" : suggestIdeaTitle(draft.conceptDescription);

  function createIdea() {
    const idea = createIdeaRecordFromDraft(draft, currentUser);
    if (!idea) return;
    setState((current) => ({ ...current, ideas: [idea, ...current.ideas] }));
    setDraft(makeBlankIdeaDraft());
    setCreating(false);
  }

  return (
    <section className="page-stack ideas-page">
      <PageHeader title="Ideas Board" body="Capture production ideas and move them into budgeting and scheduling." />
      <div className="action-row">
        <button className="primary" type="button" onClick={() => setCreating(true)}>
          Create New Idea
        </button>
      </div>
      <Panel title="Ideas Wall">
        <div className="ideas-wall">
          {state.ideas.map((idea, index) => (
            <button
              key={idea.id}
              className="sticky-note-card"
              type="button"
              style={{ rotate: `${index % 2 === 0 ? -1.2 : 1.1}deg` }}
              onClick={() => navigate(`/ideas/${idea.id}`)}
            >
              <strong>{idea.title}</strong>
              <span>{idea.shortPitch || idea.conceptDescription || "No pitch yet"}</span>
              <small>{getIdeaAutoStatus(idea, state)}</small>
            </button>
          ))}
        </div>
      </Panel>
      {creating ? (
        <div className="modal-backdrop" role="presentation">
          <section className="modal-window" role="dialog" aria-modal="true" aria-labelledby="create-idea-title">
            <div className="modal-header">
              <h3 id="create-idea-title">Create Idea</h3>
              <CloseIconButton onClick={() => setCreating(false)} />
            </div>
            <div className="form-grid">
              <Field
                label="Title"
                value={draft.title}
                onChange={(value) => setDraft({ ...draft, title: String(value) })}
                help={suggestedTitle && conceptReady ? `Suggested title: ${suggestedTitle}` : "Optional. A placeholder title will be suggested from the concept."}
              />
              <Field
                label="Short pitch"
                value={draft.shortPitch}
                onChange={(value) => setDraft({ ...draft, shortPitch: String(value) })}
              />
              <Field
                label="Concept description"
                type="textarea"
                required
                value={draft.conceptDescription}
                onChange={(value) => setDraft({ ...draft, conceptDescription: String(value) })}
                help="At least 10 characters are needed to create an idea."
              />
              <Field
                label="Production format"
                type="select"
                value={draft.productionFormat}
                options={[
                  "Studio video episode",
                  "Sketch/comedy video",
                  "Documentary/interview",
                  "Live event recording",
                  "Promotional video",
                  "Trailer/teaser",
                  "Social campaign",
                  "Audio-first production with video assets",
                  "Other / unsure"
                ]}
                onChange={(value) => setDraft({ ...draft, productionFormat: String(value) })}
              />
              <Field
                label="Intended release channel"
                value={draft.intendedReleaseChannel}
                onChange={(value) => setDraft({ ...draft, intendedReleaseChannel: String(value) })}
              />
              <Field
                label="Marketing strategy"
                value={draft.marketingStrategy}
                onChange={(value) => setDraft({ ...draft, marketingStrategy: String(value) })}
              />
              <Field
                label="Notes"
                type="textarea"
                value={draft.notes}
                onChange={(value) => setDraft({ ...draft, notes: String(value) })}
              />
            </div>
            <div className="action-row">
              <button className="primary" type="button" disabled={!conceptReady} onClick={createIdea}>
                Create Idea
              </button>
              <span className="inline-hint">
                {conceptReady ? "Ready to create." : "Add at least 10 characters to the concept description."}
              </span>
            </div>
          </section>
        </div>
      ) : null}
    </section>
  );
}

function IdeaDetailPage({
  state,
  setState,
  navigate,
  currentUser,
  ideaId,
  startBudgetForIdea,
  createScheduleFromIdea
}: PageContext & { ideaId: string }) {
  const idea = state.ideas.find((item) => item.id === ideaId);
  if (!idea) return <EmptyState title="Idea not found" body="Return to the Ideas Board and choose another idea." />;
  const ideaRecord = idea;
  const linkedBudget = state.budgets.find((budget) => budget.id === ideaRecord.linkedBudgetId);
  const linkedSchedule = state.scheduleItems.find((item) => item.id === ideaRecord.linkedScheduleItemId);
  const linkedMessages = state.messages.filter(
    (message) => message.linkedEntityType === "idea" && message.linkedEntityId === ideaRecord.id
  );
  const [draft, setDraft] = useState<IdeaDraft>({
    title: ideaRecord.title,
    shortPitch: ideaRecord.shortPitch,
    conceptDescription: ideaRecord.conceptDescription,
    productionFormat: ideaRecord.productionFormat,
    intendedReleaseChannel: ideaRecord.intendedReleaseChannel,
    marketingStrategy: ideaRecord.marketingStrategy,
    notes: ideaRecord.notes
  });
  const [savedAt, setSavedAt] = useState("");
  const conceptReady = draft.conceptDescription.trim().length >= 10;
  const derivedStatus = getIdeaAutoStatus(ideaRecord, state);

  useEffect(() => {
    setDraft({
      title: ideaRecord.title,
      shortPitch: ideaRecord.shortPitch,
      conceptDescription: ideaRecord.conceptDescription,
      productionFormat: ideaRecord.productionFormat,
      intendedReleaseChannel: ideaRecord.intendedReleaseChannel,
      marketingStrategy: ideaRecord.marketingStrategy,
      notes: ideaRecord.notes
    });
    setSavedAt("");
  }, [ideaRecord.id]);

  function saveIdea() {
    if (!conceptReady) return;
    const savedDraft: IdeaDraft = {
      ...draft,
      title: draft.title.trim() || suggestIdeaTitle(draft.conceptDescription),
      shortPitch: draft.shortPitch.trim(),
      conceptDescription: draft.conceptDescription.trim(),
      notes: draft.notes.trim()
    };
    setState((current) => ({
      ...current,
      ideas: current.ideas.map((item) => {
        if (item.id !== ideaRecord.id) return item;
        const nextIdea: Idea = {
          ...item,
          ...savedDraft,
          updatedAt: new Date().toISOString()
        };
        return {
          ...nextIdea,
          status: getIdeaAutoStatus(nextIdea, current)
        };
      })
    }));
    setDraft(savedDraft);
    setSavedAt(new Date().toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" }));
  }

  async function uploadIdeaImages(files: FileList | null) {
    if (!files?.length) return;
    const mediaFiles = Array.from(files).filter((file) => file.type.startsWith("image/") || file.type.startsWith("video/"));
    if (mediaFiles.length === 0) return;
    const now = new Date().toISOString();
    const attachments = await Promise.all(
      mediaFiles.map(async (file) => {
        const id = makeId("idea-media");
        try {
          const uploaded = await uploadIdeaMedia(ideaRecord.id, id, file);
          return {
            id,
            name: file.name,
            mimeType: file.type,
            sizeBytes: file.size,
            storagePath: uploaded.storagePath,
            downloadUrl: uploaded.downloadUrl,
            createdAt: now
          };
        } catch (error) {
          console.error("Idea media Firebase upload failed; keeping local fallback preview.", error);
          return {
            id,
            name: file.name,
            mimeType: file.type,
            sizeBytes: file.size,
            dataUrl: await readFileAsDataUrl(file),
            createdAt: now
          };
        }
      })
    );
    setState((current) => ({
      ...current,
      ideas: current.ideas.map((item) =>
        item.id === ideaRecord.id
          ? { ...item, attachments: [...(item.attachments ?? []), ...attachments], updatedAt: now }
          : item
      )
    }));
  }

  function removeIdeaImage(attachmentId: string) {
    setState((current) => ({
      ...current,
      ideas: current.ideas.map((item) =>
        item.id === ideaRecord.id
          ? {
              ...item,
              attachments: (item.attachments ?? []).filter((attachment) => attachment.id !== attachmentId),
              updatedAt: new Date().toISOString()
            }
          : item
      )
    }));
  }

  function sendLinkedMessage() {
    const recipient = state.users.find((user) => user.id !== currentUser.id && user.active);
    if (!recipient) return;
    const now = new Date().toISOString();
    const threadId = `thread-${ideaRecord.id}`;
    const thread: ChatThread = {
      id: threadId,
      title: ideaRecord.title,
      participantUserIds: [currentUser.id, recipient.id],
      createdByUserId: currentUser.id,
      createdAt: now,
      updatedAt: now,
      linkedEntityType: "idea",
      linkedEntityId: ideaRecord.id
    };
    const message: Message = {
      id: makeId("msg"),
      threadId,
      fromUserId: currentUser.id,
      toUserId: recipient.id,
      toUserIds: [recipient.id],
      mentionedUserIds: [],
      body: `Comment on ${ideaRecord.title}: please review the idea details.`,
      createdAt: now,
      linkedEntityType: "idea",
      linkedEntityId: ideaRecord.id,
      status: "sent"
    };
    setState((current) => ({
      ...current,
      threads: current.threads.some((item) => item.id === thread.id)
        ? current.threads.map((item) =>
            item.id === thread.id
              ? {
                  ...item,
                  participantUserIds: Array.from(new Set([...item.participantUserIds, ...thread.participantUserIds])),
                  updatedAt: now
                }
              : item
          )
        : [thread, ...current.threads],
      messages: [...current.messages, message]
    }));
    navigate(`/messages/${message.threadId}`);
  }

  return (
    <section className="page-stack">
      <PageHeader title={ideaRecord.title} body={ideaRecord.shortPitch || "Production idea detail"} />
      <div className="action-row">
        <button className="primary" type="button" disabled={!conceptReady} onClick={saveIdea}>
          Update Idea
        </button>
        <button className="primary" type="button" onClick={() => startBudgetForIdea(ideaRecord.id)}>
          {linkedBudget ? "Open budget" : "Plan budget for this idea"}
        </button>
        {linkedBudget ? (
          <button className="secondary" type="button" onClick={() => navigate("/schedule")}>
            Open schedule board
          </button>
        ) : null}
        <button className="ghost" type="button" onClick={sendLinkedMessage}>
          Add linked message
        </button>
        <span className="inline-hint">
          {conceptReady ? `Status: ${derivedStatus}${savedAt ? ` - updated ${savedAt}` : ""}` : "Concept description needs at least 10 characters before saving."}
        </span>
      </div>
      <div className="two-column">
        <Panel title="Idea details">
          <Field label="Title" value={draft.title} onChange={(value) => setDraft({ ...draft, title: String(value) })} />
          <Field
            label="Short pitch"
            value={draft.shortPitch}
            onChange={(value) => setDraft({ ...draft, shortPitch: String(value) })}
          />
          <Field
            label="Concept description"
            type="textarea"
            value={draft.conceptDescription}
            onChange={(value) => setDraft({ ...draft, conceptDescription: String(value) })}
            help="At least 10 characters are needed before the idea can be saved."
          />
          <Field
            label="Production format"
            type="select"
            value={draft.productionFormat}
            options={[
              "Studio video episode",
              "Sketch/comedy video",
              "Documentary/interview",
              "Live event recording",
              "Promotional video",
              "Trailer/teaser",
              "Social campaign",
              "Audio-first production with video assets",
              "Other / unsure"
            ]}
            onChange={(value) => setDraft({ ...draft, productionFormat: String(value) })}
          />
          <Field
            label="Intended release channel"
            value={draft.intendedReleaseChannel}
            onChange={(value) => setDraft({ ...draft, intendedReleaseChannel: String(value) })}
          />
          <Field
            label="Marketing strategy"
            value={draft.marketingStrategy}
            onChange={(value) => setDraft({ ...draft, marketingStrategy: String(value) })}
          />
          <div className="read-only-status">
            <strong>Status</strong>
            <span>{derivedStatus}</span>
          </div>
          <Field label="Notes" type="textarea" value={draft.notes} onChange={(value) => setDraft({ ...draft, notes: String(value) })} />
        </Panel>
        <Panel title="Idea images and references">
          <div className="image-upload-panel">
            <label className="image-upload-drop">
              <input
                type="file"
                accept="image/*,video/*"
                multiple
                onChange={(event) => {
                  void uploadIdeaImages(event.target.files);
                  event.currentTarget.value = "";
                }}
              />
              <strong>Upload Photos Or Videos</strong>
              <span>Add reference images, source clips, supporting visuals, sketches, screenshots, moodboard items, or production notes media.</span>
            </label>
            {(ideaRecord.attachments ?? []).length > 0 ? (
              <div className="idea-image-grid">
                {(ideaRecord.attachments ?? []).map((attachment) => (
                  <figure key={attachment.id} className="idea-image-card">
                    {attachment.mimeType.startsWith("video/") ? (
                      <video src={getAttachmentSource(attachment)} controls />
                    ) : (
                      <img src={getAttachmentSource(attachment)} alt={attachment.name} />
                    )}
                    <figcaption>
                      <strong>{attachment.name}</strong>
                      <small>{Math.ceil(attachment.sizeBytes / 1024)} KB</small>
                    </figcaption>
                    <button className="ghost" type="button" onClick={() => removeIdeaImage(attachment.id)}>
                      Remove
                    </button>
                  </figure>
                ))}
              </div>
            ) : (
              <EmptyState title="No media attached yet" body="Upload photos, videos or supporting material for this idea." />
            )}
          </div>
        </Panel>
        <Panel title="Links and discussion">
          <div className="detail-list">
            <span>
              <strong>Linked budget</strong>
              {linkedBudget ? (
                <button type="button" className="text-button" onClick={() => navigate(`/budget/summary/${linkedBudget.id}`)}>
                  {linkedBudget.title}
                </button>
              ) : (
                "None yet"
              )}
            </span>
            <span>
              <strong>Linked schedule item</strong>
              {linkedSchedule ? (
                <button type="button" className="text-button" onClick={() => navigate(`/schedule/${linkedSchedule.id}`)}>
                  {linkedSchedule.title}
                </button>
              ) : (
                "None yet"
              )}
            </span>
            <span>
              <strong>Messages</strong>
              {linkedMessages.length} linked message(s)
            </span>
          </div>
        </Panel>
      </div>
    </section>
  );
}

function BudgetListPage({ state, navigate, setActiveBudget }: PageContext) {
  const socialBudgets = state.socialBudgets ?? [];
  return (
    <section className="page-stack">
      <PageHeader
        title="Budget Planner"
        body="Create production budgets for full projects or lighter social media budgets for marketing plans."
      />
      <div className="action-row budget-type-actions">
        <ButtonLink to="/budget/new" onNavigate={navigate} variant="primary">
          Create New Production Budget
        </ButtonLink>
        <ButtonLink to="/budget/social-new" onNavigate={navigate} variant="secondary">
          Create New Social Media Budget
        </ButtonLink>
      </div>
      <div className="dashboard-grid budget-dashboard-grid">
        <Panel title="Production budgets">
          <div className="record-list">
            {state.budgets.map((budget) => {
              const totals = getBudgetTotals(budget);
              return (
                <button
                  className="record-row"
                  type="button"
                  key={budget.id}
                  onClick={() => {
                    setActiveBudget(budget.id);
                    navigate(`/budget/summary/${budget.id}`);
                  }}
                >
                  <strong>{budget.title}</strong>
                  <span>
                    {budget.status} - {money(totals.finalRequestedBudget)}
                  </span>
                  <small>{deriveScale(budget.answers.episodeCount)}</small>
                </button>
              );
            })}
            {state.budgets.length === 0 ? <EmptyState title="No production budgets yet" body="Create a production budget from an existing idea." /> : null}
          </div>
        </Panel>
        <Panel title="Social media budgets">
          <div className="record-list">
            {socialBudgets.map((budget) => (
              <button className="record-row" type="button" key={budget.id} onClick={() => navigate("/budget/social-new")}>
                <strong>{budget.title}</strong>
                <span>{budget.status} - {money(budget.totalBudget)}</span>
                <small>{budget.plannedPostCount} planned content piece(s) / {budget.platforms.join(" / ") || "Platforms not set"}</small>
              </button>
            ))}
            {socialBudgets.length === 0 ? <EmptyState title="No social media budgets yet" body="Create a lightweight budget for a marketing/social media plan." /> : null}
          </div>
        </Panel>
      </div>
    </section>
  );
}

function BudgetNewPage({ state, currentUser, setState, navigate }: PageContext) {
  const [selectedIdeaId, setSelectedIdeaId] = useState("");
  const [standaloneTitle, setStandaloneTitle] = useState("");
  const selectedIdea = state.ideas.find((item) => item.id === selectedIdeaId);
  const existingBudget = selectedIdea?.linkedBudgetId
    ? state.budgets.find((budget) => budget.id === selectedIdea.linkedBudgetId)
    : undefined;
  const canCreateStandalone = !selectedIdea && standaloneTitle.trim().length >= 3;

  function createBudget() {
    const idea = state.ideas.find((item) => item.id === selectedIdeaId);
    if (idea && existingBudget) {
      setState((current) => ({ ...current, activeBudgetId: existingBudget.id }));
      navigate(`/budget/summary/${existingBudget.id}`);
      return;
    }
    const budget = cloneBudgetWithRuleState(
      idea
        ? makeBlankBudget(currentUser, idea)
        : {
            ...makeBlankBudget(currentUser),
            title: standaloneTitle.trim() || "Untitled production budget",
            answers: {
              ...makeBlankBudget(currentUser).answers,
              productionTitle: standaloneTitle.trim()
            }
          }
    );
    setState((current) => ({
      ...current,
      activeBudgetId: budget.id,
      budgets: [...current.budgets, budget],
      ideas: idea
        ? current.ideas.map((item) =>
            item.id === idea.id
              ? { ...item, linkedBudgetId: budget.id, status: "Budget in progress", updatedAt: new Date().toISOString() }
              : item
          )
        : current.ideas
    }));
    navigate("/budget/intake/R1-S1");
  }
  return (
    <section className="page-stack narrow">
      <PageHeader title="Create New Production Budget" body="Start from an existing production idea, or start the budget first and create the linked idea at the end." />
      <Panel title="New production budget">
        <div className="form-grid single-column-fields">
          <label className="field">
            <span>Existing production idea</span>
            <select
              aria-label="Idea"
              value={selectedIdeaId}
              onChange={(event) => setSelectedIdeaId(event.target.value)}
            >
              <option value="">No existing idea / budget first...</option>
              {state.ideas.map((idea) => (
                <option key={idea.id} value={idea.id}>
                  {idea.title}
                </option>
              ))}
            </select>
            <small>
              {selectedIdea
                ? existingBudget
                  ? "This idea already has a budget. Continue will open it."
                  : `Production title: ${selectedIdea.title}`
                : "Budget-first mode: the linked idea description will be required on the summary screen before completion."}
            </small>
          </label>
          {!selectedIdea ? (
            <Field
              label="Budget title"
              value={standaloneTitle}
              onChange={(value) => setStandaloneTitle(String(value))}
              help="This becomes the working production title until the idea is generated."
            />
          ) : null}
        </div>
        <button className="primary" type="button" disabled={!selectedIdea && !canCreateStandalone} onClick={createBudget}>
          {existingBudget ? "Open Existing Budget" : "Continue to Production Identity"}
        </button>
      </Panel>
    </section>
  );
}


function SocialBudgetNewPage({ state, setState, navigate }: PageContext) {
  const [selectedPlanId, setSelectedPlanId] = useState("");
  const selectedPlan = state.marketingPlans.find((plan) => plan.id === selectedPlanId);
  const [selectedProductionIdeaId, setSelectedProductionIdeaId] = useState(selectedPlan?.linkedProductionIdeaId ?? "");
  const [socialIdeaDescription, setSocialIdeaDescription] = useState("");
  const [draft, setDraft] = useState({
    title: "",
    paidAdSpend: 0,
    assetCreationCost: 0,
    copywritingCost: 0,
    schedulingCost: 0,
    notes: ""
  });
  const plannedPostCount = selectedPlan ? getMarketingContentPieceCount(selectedPlan) : 1;
  const platforms = selectedPlan?.platforms ?? ["Instagram"] as MarketingPlan["platforms"];
  const requiresNewSocialIdea = !selectedPlan;
  const socialIdeaReady = !requiresNewSocialIdea || socialIdeaDescription.trim().length >= 10;
  const totalBudget =
    Number(draft.paidAdSpend || 0) +
    Number(draft.assetCreationCost || 0) +
    Number(draft.copywritingCost || 0) +
    Number(draft.schedulingCost || 0);

  function createSocialBudget() {
    if (!socialIdeaReady) return;
    const now = new Date().toISOString();
    const generatedPlan: MarketingPlan | undefined = selectedPlan
      ? undefined
      : {
          id: makeId("marketing"),
          title: draft.title.trim() || suggestIdeaTitle(socialIdeaDescription),
          description: socialIdeaDescription.trim(),
          platforms,
          needsBudget: true,
          linkedProductionIdeaId: selectedProductionIdeaId || undefined,
          runDays: 1,
          frequency: "Daily",
          postsPerDay: 1,
          scheduleColor: defaultMarketingColor,
          status: "Ready to schedule",
          notes: "Generated at the end of social media budget creation.",
          createdAt: now,
          updatedAt: now
        };
    const planId = selectedPlan?.id ?? generatedPlan?.id;
    if (!planId) return;
    const budget: SocialBudget = {
      id: makeId("social-budget"),
      marketingPlanId: planId,
      linkedProductionIdeaId: selectedProductionIdeaId || selectedPlan?.linkedProductionIdeaId,
      title: draft.title.trim() || `${selectedPlan?.title ?? generatedPlan?.title ?? "Social media"} budget`,
      status: "draft",
      platforms,
      plannedPostCount,
      paidAdSpend: Number(draft.paidAdSpend || 0),
      assetCreationCost: Number(draft.assetCreationCost || 0),
      copywritingCost: Number(draft.copywritingCost || 0),
      schedulingCost: Number(draft.schedulingCost || 0),
      totalBudget,
      notes: draft.notes.trim(),
      createdAt: now,
      updatedAt: now
    };
    setState((current) => ({
      ...current,
      socialBudgets: [budget, ...(current.socialBudgets ?? [])],
      marketingPlans: generatedPlan
        ? [{ ...generatedPlan, linkedBudgetId: budget.id }, ...current.marketingPlans]
        : current.marketingPlans.map((plan) =>
            plan.id === selectedPlan?.id
              ? { ...plan, needsBudget: true, linkedBudgetId: budget.id, linkedProductionIdeaId: selectedProductionIdeaId || plan.linkedProductionIdeaId, updatedAt: now }
              : plan
          )
    }));
    navigate(generatedPlan ? `/marketing/${generatedPlan.id}` : "/budget");
  }

  return (
    <section className="page-stack narrow">
      <PageHeader
        title="Create New Social Media Budget"
        body="Create a budget for an existing social media idea, or create the social media budget first and generate the linked social idea at the end."
      />
      <Panel title="Social media budget">
        <div className="form-grid single-column-fields">
          <label className="field">
            <span>Existing social media idea / plan</span>
            <select
              aria-label="Social media plan"
              value={selectedPlanId}
              onChange={(event) => {
                const nextPlan = state.marketingPlans.find((plan) => plan.id === event.target.value);
                setSelectedPlanId(event.target.value);
                setSelectedProductionIdeaId(nextPlan?.linkedProductionIdeaId ?? "");
              }}
            >
              <option value="">No existing social idea / budget first...</option>
              {state.marketingPlans.map((plan) => (
                <option key={plan.id} value={plan.id}>
                  {plan.title}
                </option>
              ))}
            </select>
            <small>{selectedPlan ? `${plannedPostCount} content piece(s) / ${platforms.join(" / ")}` : "Budget-first mode: add the social idea description below so the linked idea is generated."}</small>
          </label>
          <label className="field">
            <span>Linked production/project</span>
            <select
              aria-label="Linked production/project"
              value={selectedProductionIdeaId}
              onChange={(event) => setSelectedProductionIdeaId(event.target.value)}
            >
              <option value="">No linked production</option>
              {state.ideas.map((idea) => (
                <option key={idea.id} value={idea.id}>{idea.title}</option>
              ))}
            </select>
            <small>Use this when the social media budget supports a production campaign.</small>
          </label>
          {!selectedPlan ? (
            <Field
              label="Social media idea description"
              type="textarea"
              required
              value={socialIdeaDescription}
              onChange={(value) => setSocialIdeaDescription(String(value))}
              help="Minimum 10 characters. This generates the linked social media idea/plan."
            />
          ) : null}
          <Field label="Budget title" value={draft.title} onChange={(value) => setDraft({ ...draft, title: String(value) })} />
          <Field label="Paid ad spend" type="number" value={draft.paidAdSpend} onChange={(value) => setDraft({ ...draft, paidAdSpend: Number(value) })} />
          <Field label="Asset creation cost" type="number" value={draft.assetCreationCost} onChange={(value) => setDraft({ ...draft, assetCreationCost: Number(value) })} />
          <Field label="Copywriting cost" type="number" value={draft.copywritingCost} onChange={(value) => setDraft({ ...draft, copywritingCost: Number(value) })} />
          <Field label="Scheduling / management cost" type="number" value={draft.schedulingCost} onChange={(value) => setDraft({ ...draft, schedulingCost: Number(value) })} />
          <Field label="Notes" type="textarea" value={draft.notes} onChange={(value) => setDraft({ ...draft, notes: String(value) })} />
        </div>
        <div className="marketing-total-card">
          <strong>{money(totalBudget)}</strong>
          <span>Estimated social media budget total.</span>
        </div>
        <div className="action-row">
          <button className="primary" type="button" disabled={!socialIdeaReady} onClick={createSocialBudget}>
            Create Social Media Budget
          </button>
          <span className="inline-hint">{socialIdeaReady ? "Ready to create and link." : "Add at least 10 characters for the social idea description."}</span>
          <button className="secondary" type="button" onClick={() => navigate("/budget")}>
            Back to Budget Planner
          </button>
        </div>
      </Panel>
    </section>
  );
}


function activeBudgetFromContext(state: AppState, budgetId?: string): BudgetPlan | undefined {
  return (
    state.budgets.find((budget) => budget.id === budgetId) ??
    state.budgets.find((budget) => budget.id === state.activeBudgetId) ??
    state.budgets[0]
  );
}

function BudgetIntakePage({ state, updateBudget, navigate, sectionId }: PageContext & { sectionId: string }) {
  const budget = activeBudgetFromContext(state);
  const section = getRoundOneSection(sectionId);
  const [savedAt, setSavedAt] = useState("");
  if (!budget) return <EmptyState title="No active budget" body="Create a production budget to start the intake." />;
  const budgetRecord = budget;
  const completion = getRoundOneCompletion(budgetRecord.answers);
  const isComplete = isRoundOneSectionComplete(section, budgetRecord.answers);

  function setAnswer(id: string, value: AnswerValue) {
    updateBudget(budgetRecord.id, (current) => ({
      ...current,
      answers: { ...current.answers, [id]: value }
    }));
  }

  function saveProgress() {
    updateBudget(budgetRecord.id, (current) => ({
      ...current,
      updatedAt: new Date().toISOString()
    }));
    setSavedAt(new Date().toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" }));
  }

  function continueFlow() {
    const next = getNextRoundOneSection(section.id);
    if (next) {
      navigate(`/budget/intake/${next.id}`);
      return;
    }
    const prepared = cloneBudgetWithRuleState(budgetRecord);
    const triggered = getTriggeredAdaptiveSets(prepared.answers, {
      hasEquipmentBudgetLines: prepared.budgetLines.some((line) => line.isEquipment)
    });
    navigate(triggered[0] ? `/budget/adaptive/${triggered[0].id}` : "/budget/safety-review");
  }

  return (
    <section className="page-stack">
      <PageHeader
        title={section.title}
        body={`${section.purpose} Round 1 completion: ${completion.answered}/${completion.total}. Scale: ${deriveScale(
          budgetRecord.answers.episodeCount
        )}.`}
      />
      <Panel title="Mandatory Round 1 intake">
        <div className="form-grid">
          {section.questions.map((question) => {
            const required = isQuestionRequired(question, budgetRecord.answers);
            return (
              <QuestionField
                key={question.id}
                question={question}
                value={budgetRecord.answers[question.id]}
                required={required}
                onChange={(value) => setAnswer(question.id, value)}
              />
            );
          })}
        </div>
        <div className="action-row">
          <button className="secondary" type="button" onClick={saveProgress}>
            Save Budget Progress
          </button>
          <button className="primary" type="button" disabled={!isComplete} onClick={continueFlow}>
            {section.continueButton}
          </button>
          <ButtonLink to={`/budget/summary/${budgetRecord.id}`} onNavigate={navigate}>
            View Summary
          </ButtonLink>
          {savedAt ? <span className="inline-hint">Progress updated {savedAt}.</span> : null}
        </div>
      </Panel>
    </section>
  );
}

function BudgetAdaptivePage({ state, updateBudget, navigate, setId }: PageContext & { setId: string }) {
  const budget = activeBudgetFromContext(state);
  const [savedAt, setSavedAt] = useState("");
  if (!budget) return <EmptyState title="No active budget" body="Create a production budget first." />;
  const budgetRecord = budget;
  const triggeredSets = getTriggeredAdaptiveSets(budgetRecord.answers, {
    hasEquipmentBudgetLines: budgetRecord.budgetLines.some((line) => line.isEquipment)
  });
  const set = triggeredSets.find((item) => item.id === setId) ?? triggeredSets[0];
  if (!set) {
    return (
      <section className="page-stack">
        <PageHeader title="Adaptive Round 2" body="No adaptive sections are currently triggered." />
        <ButtonLink to="/budget/safety-review" onNavigate={navigate} variant="primary">
          Continue to Safety Review
        </ButtonLink>
      </section>
    );
  }
  const currentIndex = triggeredSets.findIndex((item) => item.id === set.id);
  const next = triggeredSets[currentIndex + 1];
  const answers = budgetRecord.adaptiveAnswers[set.id] ?? {};

  function updateAdaptiveAnswer(questionId: string, value: AnswerValue) {
    updateBudget(budgetRecord.id, (current) => ({
      ...current,
      adaptiveAnswers: {
        ...current.adaptiveAnswers,
        [set.id]: {
          ...(current.adaptiveAnswers[set.id] ?? {}),
          [questionId]: value
        }
      },
      adaptiveStates: {
        ...current.adaptiveStates,
        [set.id]: "answered"
      }
    }));
  }

  function markState(stateValue: AdaptiveState) {
    updateBudget(budgetRecord.id, (current) => ({
      ...current,
      adaptiveStates: { ...current.adaptiveStates, [set.id]: stateValue }
    }));
  }

  function saveProgress() {
    updateBudget(budgetRecord.id, (current) => ({
      ...current,
      updatedAt: new Date().toISOString()
    }));
    setSavedAt(new Date().toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" }));
  }

  function continueAdaptive() {
    navigate(next ? `/budget/adaptive/${next.id}` : "/budget/safety-review");
  }

  return (
    <section className="page-stack">
      <PageHeader
        title={set.title}
        body={`${set.category}. Triggered by: ${set.triggers.join("; ")}.`}
      />
      <div className="adaptive-layout">
        <Panel title="Triggered sections">
          <div className="mini-nav">
            {triggeredSets.map((item) => (
              <button
                key={item.id}
                type="button"
                className={item.id === set.id ? "active" : ""}
                onClick={() => navigate(`/budget/adaptive/${item.id}`)}
              >
                <strong>{item.title}</strong>
                <span>{budgetRecord.adaptiveStates[item.id] ?? "not_started"}</span>
              </button>
            ))}
          </div>
        </Panel>
        <Panel title="Round 2 answers">
          <div className="form-grid">
            {set.mustAsk.map((questionId) => (
              <Field
                key={questionId}
                label={prettifyKey(questionId)}
                value={answers[questionId]}
                onChange={(value) => updateAdaptiveAnswer(questionId, value)}
                help={`Locked must-ask item from ${set.id}.`}
              />
            ))}
          </div>
          <div className="action-row">
            <button className="secondary" type="button" onClick={saveProgress}>
              Save Budget Progress
            </button>
            <button className="secondary" type="button" onClick={() => markState("declined")}>
              Decline Section
            </button>
            <button className="secondary" type="button" onClick={() => markState("unsure")}>
              Mark Unsure
            </button>
            <button className="primary" type="button" onClick={continueAdaptive}>
              {next ? `Continue to ${next.title}` : "Continue to Safety Review"}
            </button>
            {savedAt ? <span className="inline-hint">Progress updated {savedAt}.</span> : null}
          </div>
        </Panel>
      </div>
    </section>
  );
}

function BudgetSafetyPage({ state, updateBudget, navigate }: PageContext) {
  const budget = activeBudgetFromContext(state);
  const [savedAt, setSavedAt] = useState("");
  if (!budget) return <EmptyState title="No active budget" body="Create a production budget first." />;
  const budgetRecord = budget;
  const triggered = getTriggeredAdaptiveSets(budgetRecord.answers, {
    hasEquipmentBudgetLines: budgetRecord.budgetLines.some((line) => line.isEquipment)
  });
  const matched = getMatchedValidationRules(budgetRecord.answers);
  const entries = getSafetyReviewEntries(budgetRecord.answers, triggered, matched, budgetRecord.safetyReview);
  const roleWarnings = runRoleOverloadChecks(budgetRecord.answers);

  function setSafety(id: string, stateValue: SafetyState) {
    updateBudget(budgetRecord.id, (current) => ({
      ...current,
      safetyReview: { ...current.safetyReview, [id]: stateValue }
    }));
  }

  function saveProgress() {
    updateBudget(budgetRecord.id, (current) => ({
      ...current,
      updatedAt: new Date().toISOString()
    }));
    setSavedAt(new Date().toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" }));
  }

  function continueSummary() {
    updateBudget(budgetRecord.id, (current) => ({
      ...current,
      skippedReviewComplete: true,
      roleChecksComplete: true
    }));
    navigate(`/budget/summary/${budgetRecord.id}`);
  }

  return (
    <section className="page-stack">
      <PageHeader
        title="Safety-Net Review"
        body="Every skipped or unasked cost area remains reviewable before summary and export."
      />
      <Panel title="Role overload checks">
        {roleWarnings.length === 0 ? (
          <p>No role overload warnings detected from current assignments.</p>
        ) : (
          <div className="warning-list">
            {roleWarnings.map((warning) => (
              <div key={warning.id}>
                <strong>{warning.message}</strong>
                <span>{warning.recommendation}</span>
              </div>
            ))}
          </div>
        )}
      </Panel>
      <Panel title="Review items">
        <div className="safety-grid">
          {entries.map((entry) => (
            <div key={entry.id} className={`safety-item ${entry.state}`}>
              <strong>{entry.item}</strong>
              <span>{entry.category}</span>
              <small>{entry.reason}</small>
              <div className="button-strip">
                <button type="button" onClick={() => setSafety(entry.id, "add_to_plan")}>
                  Add to Plan
                </button>
                <button type="button" onClick={() => setSafety(entry.id, "not_required")}>
                  Confirm Not Required
                </button>
                <button type="button" onClick={() => setSafety(entry.id, "unsure")}>
                  Mark Unsure
                </button>
                <button type="button" onClick={() => setSafety(entry.id, "pending")}>
                  View Explanation
                </button>
              </div>
            </div>
          ))}
        </div>
        <div className="action-row">
          <button className="secondary" type="button" onClick={saveProgress}>
            Save Budget Progress
          </button>
          <button className="primary" type="button" onClick={continueSummary}>
            Continue to Production Summary
          </button>
          {savedAt ? <span className="inline-hint">Progress updated {savedAt}.</span> : null}
        </div>
      </Panel>
    </section>
  );
}

function BudgetSummaryPage({ state, currentUser, setState, updateBudget, navigate, budgetId }: PageContext & { budgetId?: string }) {
  const budget = activeBudgetFromContext(state, budgetId);
  if (!budget) return <EmptyState title="Budget not found" body="Create or select a budget first." />;
  const budgetRecord = budget;
  const triggered = getTriggeredAdaptiveSets(budgetRecord.answers, {
    hasEquipmentBudgetLines: budgetRecord.budgetLines.some((line) => line.isEquipment)
  });
  const matchedRules = getMatchedValidationRules(budgetRecord.answers);
  const risks = getRiskFlags(budgetRecord.answers, triggered, matchedRules);
  const totals = getBudgetTotals(budgetRecord);
  const blockers = validateExport(budgetRecord);
  const completion = getRoundOneCompletion(budgetRecord.answers);
  const linkedIdea = budgetRecord.ideaId ? state.ideas.find((idea) => idea.id === budgetRecord.ideaId) : undefined;
  const [newIdeaDescription, setNewIdeaDescription] = useState("");
  const newIdeaReady = newIdeaDescription.trim().length >= 10;

  function createLinkedIdeaFromBudget() {
    if (!newIdeaReady) return;
    const idea = makeIdeaFromBudgetDescription(budgetRecord, currentUser, newIdeaDescription);
    setState((current) => ({
      ...current,
      ideas: [idea, ...current.ideas],
      budgets: current.budgets.map((budget) =>
        budget.id === budgetRecord.id
          ? { ...budget, ideaId: idea.id, title: idea.title, updatedAt: new Date().toISOString() }
          : budget
      )
    }));
    setNewIdeaDescription("");
  }

  function approveBudget() {
    const totalsSnapshot = calculateBudgetTotals(budgetRecord.budgetLines, budgetRecord.contingencyIncluded);
    updateBudget(budgetRecord.id, (current) => ({
      ...current,
      status: "approved",
      lockedSnapshot: {
        lockedAt: new Date().toISOString(),
        lines: current.budgetLines,
        totals: totalsSnapshot
      }
    }));
  }

  return (
    <section className="page-stack">
      <PageHeader title={budgetRecord.title} body="Production summary and export readiness." />
      {!linkedIdea ? (
        <Panel title="Linked production idea required">
          <p className="warning-text">
            This budget was started first. Add at least 10 characters describing the production idea so the app can create and link the missing idea record.
          </p>
          <Field
            label="Production idea description"
            type="textarea"
            required
            value={newIdeaDescription}
            onChange={(value) => setNewIdeaDescription(String(value))}
            help="Minimum 10 characters. This generates the linked idea for this budget."
          />
          <div className="action-row">
            <button className="primary" type="button" disabled={!newIdeaReady} onClick={createLinkedIdeaFromBudget}>
              Generate Linked Production Idea
            </button>
            <span className="inline-hint">{newIdeaReady ? "Ready to generate and link." : "Add a clearer production idea description."}</span>
          </div>
        </Panel>
      ) : null}
      <div className="summary-grid">
        <Metric label="Round 1" value={`${completion.answered}/${completion.total}`} />
        <Metric label="Triggered Round 2" value={String(triggered.length)} />
        <Metric label="Validation rules" value={String(matchedRules.length)} />
        <Metric label="Final requested budget" value={money(totals.finalRequestedBudget)} />
      </div>
      <div className="two-column">
        <Panel title="Budget totals">
          <TotalsTable totals={totals} />
        </Panel>
        <Panel title="Export validation">
          {blockers.length === 0 ? (
            <p className="success-text">Export validation is clear.</p>
          ) : (
            <ul className="plain-list">
              {blockers.map((blocker) => (
                <li key={blocker}>{blocker}</li>
              ))}
            </ul>
          )}
          <div className="action-row">
            <ButtonLink to={`/budget/detail/${budgetRecord.id}`} onNavigate={navigate} variant="primary">
              Build Detailed Budget Plan
            </ButtonLink>
            <button className="secondary" type="button" disabled={!linkedIdea} onClick={approveBudget}>
              Approve and Lock Snapshot
            </button>
          </div>
        </Panel>
      </div>
      <Panel title="Risk flags">
        <div className="tag-list warning-tags">
          {risks.length === 0 ? <span>No current risk flags</span> : risks.map((risk) => <span key={risk}>{risk}</span>)}
        </div>
      </Panel>
    </section>
  );
}

function BudgetDetailPage({ state, updateBudget, navigate, budgetId }: PageContext & { budgetId?: string }) {
  const budget = activeBudgetFromContext(state, budgetId);
  if (!budget) return <EmptyState title="Budget not found" body="Create or select a budget first." />;
  const budgetRecord = budget;
  const totals = getBudgetTotals(budgetRecord);
  const exportResult = buildExportPayload(budgetRecord);

  function updateLineStatus(lineId: string, status: ReconciliationStatus) {
    updateBudget(budgetRecord.id, (current) => ({
      ...current,
      equipmentReconciliation: { ...current.equipmentReconciliation, [lineId]: status },
      budgetLines: current.budgetLines.map((line) =>
        line.id === lineId ? { ...line, reconciliationStatus: status } : line
      )
    }));
  }

  return (
    <section className="page-stack">
      <PageHeader title="Detailed budget" body={`${budgetRecord.title}. Status: ${budgetRecord.status}.`} />
      <div className="action-row">
        <button
          className="secondary"
          type="button"
          onClick={() =>
            updateBudget(budgetRecord.id, (current) => ({
              ...current,
              equipmentReviewComplete: true
            }))
          }
        >
          Mark Equipment Review Complete
        </button>
        <button
          className="secondary"
          type="button"
          onClick={() =>
            updateBudget(budgetRecord.id, (current) => ({
              ...current,
              contingencyIncluded: !current.contingencyIncluded
            }))
          }
        >
          {budgetRecord.contingencyIncluded ? "Decline Contingency With Warning" : "Include Contingency"}
        </button>
        <ButtonLink to={`/budget/summary/${budgetRecord.id}`} onNavigate={navigate}>
          Continue to Production Summary
        </ButtonLink>
      </div>
      <Panel title="Budget lines and equipment reconciliation">
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Line</th>
                <th>Category</th>
                <th>Source</th>
                <th>Value</th>
                <th>Reconciliation</th>
              </tr>
            </thead>
            <tbody>
              {budgetRecord.budgetLines.map((line) => (
                <tr key={line.id}>
                  <td>{line.label}</td>
                  <td>{line.category}</td>
                  <td>{line.source}</td>
                  <td>{money(line.fullValue)}</td>
                  <td>
                    {line.isEquipment ? (
                      <select
                        value={line.reconciliationStatus}
                        onChange={(event) => updateLineStatus(line.id, event.target.value as ReconciliationStatus)}
                      >
                        {reconciliationStatuses.map((status) => (
                          <option key={status} value={status}>
                            {getReconciliationStatusLabel(status)}
                          </option>
                        ))}
                      </select>
                    ) : (
                      getReconciliationStatusLabel(line.reconciliationStatus)
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Panel>
      <div className="two-column">
        <Panel title="Totals">
          <TotalsTable totals={totals} />
        </Panel>
        <Panel title="Export">
          {exportResult.ok ? (
            <pre className="export-box">{JSON.stringify(exportResult.payload, null, 2)}</pre>
          ) : (
            <ul className="plain-list">
              {exportResult.blockers.map((blocker) => (
                <li key={blocker}>{blocker}</li>
              ))}
            </ul>
          )}
        </Panel>
      </div>
    </section>
  );
}

function TotalsTable({ totals }: { totals: ReturnType<typeof getBudgetTotals> }) {
  return (
    <dl className="totals-list">
      <div>
        <dt>Full Production Requirement Value</dt>
        <dd>{money(totals.fullProductionRequirementValue)}</dd>
      </div>
      <div>
        <dt>Planuf Supplied Value</dt>
        <dd>{money(totals.planufSuppliedValue)}</dd>
      </div>
      <div>
        <dt>Company Investment Request</dt>
        <dd>{money(totals.companyInvestmentRequest)}</dd>
      </div>
      <div>
        <dt>Production Budget Request</dt>
        <dd>{money(totals.productionBudgetRequest)}</dd>
      </div>
      <div>
        <dt>Contingency</dt>
        <dd>{money(totals.contingency)}</dd>
      </div>
      <div>
        <dt>Final Requested Budget</dt>
        <dd>{money(totals.finalRequestedBudget)}</dd>
      </div>
    </dl>
  );
}

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <div className="metric">
      <span>{label}</span>
      <strong>{value}</strong>
    </div>
  );
}

type MarketingDraft = Pick<
  MarketingPlan,
  "title" | "description" | "platforms" | "needsBudget" | "linkedProductionIdeaId" | "startDate" | "runDays" | "frequency" | "postsPerDay" | "scheduleColor" | "notes"
>;

function makeBlankMarketingDraft(): MarketingDraft {
  return {
    title: "",
    description: "",
    platforms: ["Instagram", "TikTok"],
    needsBudget: false,
    linkedProductionIdeaId: "",
    startDate: "",
    runDays: 14,
    frequency: "Every other day",
    postsPerDay: 1,
    scheduleColor: defaultMarketingColor,
    notes: ""
  };
}

function createMarketingRecordFromDraft(draft: MarketingDraft): MarketingPlan | null {
  if (draft.description.trim().length < 10) return null;
  const now = new Date().toISOString();
  const title = draft.title.trim() || suggestIdeaTitle(draft.description);
  const plan: MarketingPlan = {
    id: makeId("marketing"),
    title,
    description: draft.description.trim(),
    platforms: draft.platforms.length ? draft.platforms : ["Instagram"],
    needsBudget: draft.needsBudget,
    linkedProductionIdeaId: draft.linkedProductionIdeaId || undefined,
    startDate: draft.startDate || undefined,
    runDays: Math.max(1, Number(draft.runDays) || 1),
    frequency: draft.frequency,
    postsPerDay: Math.max(1, Number(draft.postsPerDay) || 1),
    scheduleColor: draft.scheduleColor || defaultMarketingColor,
    status: draft.startDate ? "Scheduled" : "Ready to schedule",
    notes: draft.notes.trim(),
    createdAt: now,
    updatedAt: now
  };
  return { ...plan, contentPieces: getMarketingContentPieces(plan) };
}

function MarketingPage({ state, setState, navigate }: PageContext) {
  const [creating, setCreating] = useState(false);
  const [draft, setDraft] = useState<MarketingDraft>(() => makeBlankMarketingDraft());
  const descriptionReady = draft.description.trim().length >= 10;
  const scheduledPlans = state.marketingPlans.filter((plan) => plan.startDate);
  const unscheduledPlans = state.marketingPlans.filter((plan) => !plan.startDate);

  function createMarketingPlan() {
    const plan = createMarketingRecordFromDraft(draft);
    if (!plan) return;
    setState((current) => ({ ...current, marketingPlans: [plan, ...current.marketingPlans] }));
    setDraft(makeBlankMarketingDraft());
    setCreating(false);
  }

  return (
    <section className="page-stack">
      <PageHeader
        title="Marketing Planner"
        body="Plan social media ideas, campaign runs, required content pieces and social schedule overlays."
      />
      <div className="action-row">
        <button className="primary" type="button" onClick={() => setCreating(true)}>
          Create Social Media Idea
        </button>
      </div>
      <div className="dashboard-grid marketing-dashboard-grid">
        <Panel title="Scheduled social plans">
          <div className="record-list compact-record-list">
            {scheduledPlans.map((plan) => (
              <button key={plan.id} className="record-row marketing-record-row" type="button" onClick={() => navigate(`/marketing/${plan.id}`)}>
                <span className="record-colour-dot" style={{ background: plan.scheduleColor }} aria-hidden="true" />
                <strong>{plan.title}</strong>
                <span>{plan.platforms.join(" / ")} - {getMarketingContentPieceCount(plan)} content pieces</span>
                <small>{formatDate(plan.startDate)} for {plan.runDays} days / {plan.frequency}</small>
              </button>
            ))}
            {scheduledPlans.length === 0 ? <EmptyState title="No social plans scheduled" body="Create a social media idea, then set a start date or drag it onto the schedule." /> : null}
          </div>
        </Panel>
        <Panel title="Social ideas waiting to schedule">
          <div className="record-list compact-record-list">
            {unscheduledPlans.map((plan) => (
              <button key={plan.id} className="record-row marketing-record-row" type="button" onClick={() => navigate(`/marketing/${plan.id}`)}>
                <span className="record-colour-dot" style={{ background: plan.scheduleColor }} aria-hidden="true" />
                <strong>{plan.title}</strong>
                <span>{plan.platforms.join(" / ")} - budget {plan.needsBudget ? "required" : "not required"}</span>
                <small>Drag from the Home schedule panel, or open to set a start date.</small>
              </button>
            ))}
            {unscheduledPlans.length === 0 ? <EmptyState title="Nothing waiting" body="Unscheduled social media ideas will appear here." /> : null}
          </div>
        </Panel>
      </div>
      {creating ? (
        <div className="modal-backdrop" role="presentation">
          <section className="modal-window" role="dialog" aria-modal="true" aria-labelledby="create-marketing-title">
            <div className="modal-header">
              <h3 id="create-marketing-title">Create Social Media Idea</h3>
              <CloseIconButton onClick={() => setCreating(false)} />
            </div>
            <MarketingPlanFields draft={draft} onChange={setDraft} productionIdeas={state.ideas} />
            <div className="marketing-total-card">
              <strong>{getMarketingContentPieceCount(createMarketingRecordFromDraft(draft) ?? { ...draft, id: "draft", status: "Draft", createdAt: "", updatedAt: "" } as MarketingPlan)} content pieces</strong>
              <span>{getMarketingPlacementCount(createMarketingRecordFromDraft(draft) ?? { ...draft, id: "draft", status: "Draft", createdAt: "", updatedAt: "" } as MarketingPlan)} total platform placements if posted to all selected platforms.</span>
            </div>
            <div className="action-row">
              <button className="primary" type="button" disabled={!descriptionReady} onClick={createMarketingPlan}>
                Create Social Media Idea
              </button>
              <span className="inline-hint">{descriptionReady ? "Ready to create." : "Add at least 10 characters to the description."}</span>
            </div>
          </section>
        </div>
      ) : null}
    </section>
  );
}

function MarketingPlanFields({ draft, onChange, productionIdeas }: { draft: MarketingDraft; onChange: (draft: MarketingDraft) => void; productionIdeas: Idea[] }) {
  const draftPlan = {
    ...draft,
    id: "draft",
    title: draft.title || "Draft social plan",
    status: draft.startDate ? "Scheduled" : "Draft",
    createdAt: "",
    updatedAt: ""
  } as MarketingPlan;
  return (
    <div className="form-grid marketing-form-grid">
      <Field label="Social media idea title" value={draft.title} onChange={(value) => onChange({ ...draft, title: String(value) })} />
      <Field
        label="Description"
        type="textarea"
        required
        value={draft.description}
        onChange={(value) => onChange({ ...draft, description: String(value) })}
        help="What is the content idea, hook, format, and intended audience reaction?"
      />
      <Field
        label="Platforms"
        type="multi-select"
        value={draft.platforms}
        options={[...socialPlatforms]}
        onChange={(value) => onChange({ ...draft, platforms: Array.isArray(value) ? value as MarketingPlan["platforms"] : [] })}
      />
      <label className="field">
        <span>Linked production/project</span>
        <select
          aria-label="Linked production/project"
          value={draft.linkedProductionIdeaId ?? ""}
          onChange={(event) => onChange({ ...draft, linkedProductionIdeaId: event.target.value })}
        >
          <option value="">No linked production</option>
          {productionIdeas.map((idea) => (
            <option key={idea.id} value={idea.id}>{idea.title}</option>
          ))}
        </select>
        <small>Use this when the social plan supports a specific production campaign.</small>
      </label>
      <fieldset className="field fieldset">
        <legend>Budget needed?</legend>
        <div className="segmented">
          <button className={draft.needsBudget ? "selected" : ""} type="button" onClick={() => onChange({ ...draft, needsBudget: true })}>Yes</button>
          <button className={!draft.needsBudget ? "selected" : ""} type="button" onClick={() => onChange({ ...draft, needsBudget: false })}>No</button>
        </div>
        <small>Social budgets will use a lighter separate flow later, not the full production budget intake.</small>
      </fieldset>
      <Field label="Start date" type="date" value={draft.startDate ?? ""} onChange={(value) => onChange({ ...draft, startDate: String(value) })} />
      <Field label="Run length in days" type="number" value={draft.runDays} min={1} onChange={(value) => onChange({ ...draft, runDays: Number(value) })} />
      <Field
        label="Posting frequency"
        type="select"
        value={draft.frequency}
        options={[...socialFrequencyOptions]}
        onChange={(value) => onChange({ ...draft, frequency: value as MarketingPlan["frequency"] })}
      />
      <Field label="Posts per posting day" type="number" value={draft.postsPerDay} min={1} onChange={(value) => onChange({ ...draft, postsPerDay: Number(value) })} />
      <label className="field color-field">
        <span>Schedule colour</span>
        <input type="color" value={draft.scheduleColor} onChange={(event) => onChange({ ...draft, scheduleColor: event.target.value })} />
        <small>This colour is used for the social overlay on the homepage scheduler.</small>
      </label>
      <Field label="Notes" type="textarea" value={draft.notes} onChange={(value) => onChange({ ...draft, notes: String(value) })} />
      <div className="marketing-total-card full-width-field">
        <strong>{getMarketingContentPieceCount(draftPlan)} content pieces required</strong>
        <span>{getMarketingPlacementCount(draftPlan)} total platform placements based on the selected platforms.</span>
      </div>
    </div>
  );
}

function MarketingDetailPage({ state, setState, marketingId, navigate }: PageContext & { marketingId: string }) {
  const plan = state.marketingPlans.find((item) => item.id === marketingId);
  if (!plan) return <EmptyState title="Marketing plan not found" body="Return to the Marketing Planner and choose another plan." />;
  const planRecord = plan;
  const [draft, setDraft] = useState<MarketingDraft>({
    title: planRecord.title,
    description: planRecord.description,
    platforms: planRecord.platforms,
    needsBudget: planRecord.needsBudget,
    linkedProductionIdeaId: planRecord.linkedProductionIdeaId ?? "",
    startDate: planRecord.startDate ?? "",
    runDays: planRecord.runDays,
    frequency: planRecord.frequency,
    postsPerDay: planRecord.postsPerDay,
    scheduleColor: planRecord.scheduleColor,
    notes: planRecord.notes
  });
  const draftAsPlan = { ...planRecord, ...draft, startDate: draft.startDate || undefined };

  function savePlan() {
    setState((current) => ({
      ...current,
      marketingPlans: current.marketingPlans.map((item) => {
        if (item.id !== planRecord.id) return item;
        const nextPlan: MarketingPlan = {
          ...item,
          ...draft,
          title: draft.title.trim() || suggestIdeaTitle(draft.description),
          description: draft.description.trim(),
          startDate: draft.startDate || undefined,
          runDays: Math.max(1, Number(draft.runDays) || 1),
          postsPerDay: Math.max(1, Number(draft.postsPerDay) || 1),
          status: draft.startDate ? "Scheduled" : "Ready to schedule",
          updatedAt: new Date().toISOString()
        };
        return { ...nextPlan, contentPieces: getMarketingContentPieces(nextPlan) };
      })
    }));
  }

  function updateContentPiece(pieceNumber: number, updates: Partial<MarketingContentPiece>) {
    setState((current) => ({
      ...current,
      marketingPlans: current.marketingPlans.map((item) => {
        if (item.id !== planRecord.id) return item;
        const pieces = getMarketingContentPieces(item).map((piece) =>
          piece.pieceNumber === pieceNumber ? { ...piece, ...updates, updatedAt: new Date().toISOString() } : piece
        );
        return { ...item, contentPieces: pieces, updatedAt: new Date().toISOString() };
      })
    }));
  }

  async function uploadContentPieceFiles(pieceNumber: number, files: FileList | null) {
    if (!files?.length) return;
    const acceptedFiles = Array.from(files).filter((file) => file.type.startsWith("image/") || file.type.startsWith("video/"));
    if (acceptedFiles.length === 0) return;
    const now = new Date().toISOString();
    const currentPiece = getMarketingContentPieces(planRecord).find((piece) => piece.pieceNumber === pieceNumber);
    const pieceId = currentPiece?.id ?? `piece-${pieceNumber}`;
    const attachments = await Promise.all(acceptedFiles.map(async (file) => {
      const id = makeId("content-media");
      try {
        const uploaded = await uploadMarketingMedia(planRecord.id, pieceId, id, file);
        return {
          id,
          name: file.name,
          mimeType: file.type,
          sizeBytes: file.size,
          storagePath: uploaded.storagePath,
          downloadUrl: uploaded.downloadUrl,
          createdAt: now
        };
      } catch (error) {
        console.error("Marketing media Firebase upload failed; keeping local fallback preview.", error);
        return {
          id,
          name: file.name,
          mimeType: file.type,
          sizeBytes: file.size,
          dataUrl: await readFileAsDataUrl(file),
          createdAt: now
        };
      }
    }));
    updateContentPiece(pieceNumber, { attachments: [...(currentPiece?.attachments ?? []), ...attachments] });
  }

  function removeContentPieceAttachment(pieceNumber: number, attachmentId: string) {
    const currentPiece = getMarketingContentPieces(planRecord).find((piece) => piece.pieceNumber === pieceNumber);
    updateContentPiece(pieceNumber, {
      attachments: (currentPiece?.attachments ?? []).filter((attachment) => attachment.id !== attachmentId)
    });
  }

  const contentPieces = getMarketingContentPieces(draftAsPlan as MarketingPlan);

  return (
    <section className="page-stack">
      <PageHeader title={planRecord.title} body="Social media plan detail and schedule settings." />
      <div className="action-row">
        <button className="secondary" type="button" onClick={() => navigate("/marketing")}>Back to Marketing</button>
        <button className="primary" type="button" onClick={savePlan}>Update Social Plan</button>
        {draft.needsBudget ? <button className="secondary" type="button" onClick={() => navigate("/budget/social-new")}>Create Social Budget</button> : null}
      </div>
      <div className="two-column">
        <Panel title="Social media plan">
          <MarketingPlanFields draft={draft} onChange={setDraft} productionIdeas={state.ideas} />
        </Panel>
        <Panel title="Planned output summary">
          <div className="detail-list">
            <span><strong>Content pieces required</strong>{getMarketingContentPieceCount(draftAsPlan)}</span>
            <span><strong>Total platform placements</strong>{getMarketingPlacementCount(draftAsPlan)}</span>
            <span><strong>Platforms</strong>{draft.platforms.join(" / ") || "Not selected"}</span>
            <span><strong>Schedule status</strong>{draft.startDate ? `Starts ${formatDate(draft.startDate)}` : "Not scheduled yet"}</span>
            <span><strong>Budget</strong>{draft.needsBudget ? "Social budget required" : "No budget required"}</span>
          </div>
        </Panel>
      </div>
      <Panel title="Content pieces">
        <div className="content-piece-list">
          {contentPieces.map((piece) => (
            <article className="content-piece-card" key={piece.id}>
              <div className="content-piece-header">
                <strong>Content Piece {piece.pieceNumber}</strong>
                <span>{piece.description.trim() ? "Detailed" : "Needs description"}</span>
              </div>
              <Field
                label={`Description For Content Piece ${piece.pieceNumber}`}
                type="textarea"
                value={piece.description}
                onChange={(value) => updateContentPiece(piece.pieceNumber, { description: String(value) })}
                help="Describe the hook, shot idea, edit idea, caption angle or reference for this specific piece of content."
              />
              <label className="image-upload-drop compact-media-upload">
                <input
                  type="file"
                  accept="image/*,video/*"
                  multiple
                  onChange={(event) => {
                    void uploadContentPieceFiles(piece.pieceNumber, event.target.files);
                    event.currentTarget.value = "";
                  }}
                />
                <strong>Upload Image Or Video</strong>
                <span>Add a reference, sketch, screenshot, draft clip or source media for this content piece.</span>
              </label>
              {(piece.attachments ?? []).length > 0 ? (
                <div className="idea-image-grid content-media-grid">
                  {(piece.attachments ?? []).map((attachment) => (
                    <figure key={attachment.id} className="idea-image-card content-media-card">
                      {attachment.mimeType.startsWith("video/") ? (
                        <video src={getAttachmentSource(attachment)} controls />
                      ) : (
                        <img src={getAttachmentSource(attachment)} alt={attachment.name} />
                      )}
                      <figcaption>
                        <strong>{attachment.name}</strong>
                        <small>{Math.ceil(attachment.sizeBytes / 1024)} KB</small>
                      </figcaption>
                      <button className="ghost" type="button" onClick={() => removeContentPieceAttachment(piece.pieceNumber, attachment.id)}>
                        Remove
                      </button>
                    </figure>
                  ))}
                </div>
              ) : null}
            </article>
          ))}
        </div>
      </Panel>
    </section>
  );
}

function SchedulePage(context: PageContext) {
  return <ScheduleWorkspace {...context} showHeader />;
}

function ScheduleWorkspace({
  state,
  setState,
  navigate,
  showHeader = true
}: Pick<PageContext, "state" | "setState" | "navigate"> & { showHeader?: boolean }) {
  const initialYear =
    Number(state.scheduleItems.find((item) => item.releaseDate)?.releaseDate?.slice(0, 4)) ||
    new Date().getFullYear();
  const [calendarYear, setCalendarYear] = useState(initialYear);
  const [selectedScheduleId, setSelectedScheduleId] = useState(state.scheduleItems[0]?.id ?? "");
  const [previewOccurrenceId, setPreviewOccurrenceId] = useState("");
  const [scheduleOverlay, setScheduleOverlay] = useState<(typeof scheduleOverlayOptions)[number]>("Both");
  const [selectedProductionFilter, setSelectedProductionFilter] = useState("all");
  const todayDate = getTodayDateValue();
  const showProductions = scheduleOverlay === "Both" || scheduleOverlay === "Productions";
  const showMarketing = scheduleOverlay === "Both" || scheduleOverlay === "Marketing";
  const selectedSchedule = state.scheduleItems.find((item) => item.id === selectedScheduleId) ?? state.scheduleItems[0];
  const selectedEditor = state.editorProfiles.find((profile) => profile.id === selectedSchedule?.editorId);
  const selectedCalculated = selectedSchedule
    ? calculateSchedule(selectedSchedule, state.scheduleDefaults, selectedEditor)
    : undefined;
  const filteredScheduleItems = useMemo(
    () => state.scheduleItems.filter((item) => selectedProductionFilter === "all" || item.linkedIdeaId === selectedProductionFilter),
    [selectedProductionFilter, state.scheduleItems]
  );
  const filteredMarketingPlans = useMemo(
    () => state.marketingPlans.filter((plan) => selectedProductionFilter === "all" || plan.linkedProductionIdeaId === selectedProductionFilter),
    [selectedProductionFilter, state.marketingPlans]
  );
  const scheduledByDate = useMemo(() => {
    const grouped = new Map<string, ScheduleOccurrence[]>();
    filteredScheduleItems.forEach((item) => {
      getScheduleOccurrences(item).forEach((occurrence) => {
        const existing = grouped.get(occurrence.date) ?? [];
        existing.push(occurrence);
        grouped.set(occurrence.date, existing);
      });
    });
    return grouped;
  }, [filteredScheduleItems]);
  const marketingByDate = useMemo(() => {
    const grouped = new Map<string, MarketingOccurrence[]>();
    filteredMarketingPlans.forEach((plan) => {
      getMarketingOccurrences(plan).forEach((occurrence) => {
        const existing = grouped.get(occurrence.date) ?? [];
        existing.push(occurrence);
        grouped.set(occurrence.date, existing);
      });
    });
    return grouped;
  }, [filteredMarketingPlans]);
  const unscheduledProjects = state.budgets.flatMap((budget) => {
    if (!budget.ideaId || state.scheduleItems.some((item) => item.linkedBudgetId === budget.id)) return [];
    if (selectedProductionFilter !== "all" && budget.ideaId !== selectedProductionFilter) return [];
    const idea = state.ideas.find((item) => item.id === budget.ideaId);
    if (!idea) return [];
    return [{ budget, idea }];
  });
  const unscheduledMarketingPlans = state.marketingPlans.filter((plan) =>
    !plan.startDate && (selectedProductionFilter === "all" || plan.linkedProductionIdeaId === selectedProductionFilter)
  );

  function buildScheduleFromBudget(budget: BudgetPlan, idea: Idea, releaseDate: string): ScheduleItem {
    const editor = state.editorProfiles[0];
    const draft: Partial<ScheduleItem> = {
      linkedIdeaId: idea.id,
      linkedBudgetId: budget.id,
      title: idea.title,
      releaseDate,
      releaseChannel: String(budget.answers.mainReleaseChannel ?? idea.intendedReleaseChannel),
      episodeCount: toNumber(budget.answers.episodeCount, 1),
      releaseCadence: toNumber(budget.answers.episodeCount, 1) > 1 ? "Weekly release" : "One-off / special",
      releaseIntervalDays: toNumber(budget.answers.episodeCount, 1) > 1 ? 7 : 0,
      scheduleColor: defaultProductionColor,
      runtimeMinutes: toNumber(budget.answers.runtimeMinutes, 20),
      editorId: editor?.id,
      filmingDays: toNumber(budget.answers.filmingDays, 1),
      notes: ""
    };
    const calculatedDates = calculateSchedule(draft, state.scheduleDefaults, editor);
    return {
      id: makeId("schedule"),
      ...draft,
      title: draft.title ?? idea.title,
      calculatedDates,
      unknownDataWarnings: calculatedDates.warnings,
      editingDaysCalculated:
        editor && draft.episodeCount ? Math.ceil(Number(draft.episodeCount) / editor.speed) : undefined,
      notes: ""
    };
  }

  function scheduleBudgetOnDate(budgetId: string, releaseDate: string) {
    const budget = state.budgets.find((item) => item.id === budgetId);
    const idea = state.ideas.find((item) => item.id === budget?.ideaId);
    if (!budget || !idea) return;
    const schedule = buildScheduleFromBudget(budget, idea, releaseDate);
    setState((current) => ({
      ...current,
      scheduleItems: [...current.scheduleItems, schedule],
      ideas: current.ideas.map((item) =>
        item.id === idea.id
          ? { ...item, linkedScheduleItemId: schedule.id, status: "Scheduled", updatedAt: new Date().toISOString() }
          : item
      )
    }));
    setSelectedScheduleId(schedule.id);
  }

  function moveScheduleToDate(scheduleId: string, releaseDate: string) {
    setState((current) => ({
      ...current,
      scheduleItems: current.scheduleItems.map((item) => {
        if (item.id !== scheduleId) return item;
        const editor = current.editorProfiles.find((profile) => profile.id === item.editorId);
        const next = { ...item, releaseDate };
        const calculatedDates = calculateSchedule(next, current.scheduleDefaults, editor);
        return { ...next, calculatedDates, unknownDataWarnings: calculatedDates.warnings };
      })
    }));
    setSelectedScheduleId(scheduleId);
  }

  function moveMarketingToDate(marketingId: string, startDate: string) {
    setState((current) => ({
      ...current,
      marketingPlans: current.marketingPlans.map((plan) =>
        plan.id === marketingId
          ? { ...plan, startDate, status: "Scheduled", updatedAt: new Date().toISOString() }
          : plan
      )
    }));
  }

  function handleDrop(event: React.DragEvent<HTMLDivElement>, releaseDate: string) {
    event.preventDefault();
    const payload = event.dataTransfer.getData("text/plain");
    if (payload.startsWith("budget:")) scheduleBudgetOnDate(payload.replace("budget:", ""), releaseDate);
    if (payload.startsWith("schedule:")) moveScheduleToDate(payload.replace("schedule:", ""), releaseDate);
    if (payload.startsWith("marketing:")) moveMarketingToDate(payload.replace("marketing:", ""), releaseDate);
  }

  function updateSelectedSchedule(field: keyof ScheduleItem, value: AnswerValue) {
    if (!selectedSchedule) return;
    setState((current) => ({
      ...current,
      scheduleItems: current.scheduleItems.map((item) => {
        if (item.id !== selectedSchedule.id) return item;
        const editor = current.editorProfiles.find((profile) => profile.id === item.editorId);
        const nextBase = { ...item, [field]: value };
        const next =
          field === "episodeCount" && Number(value) > 1 && (!item.releaseCadence || item.releaseCadence === "One-off / special")
            ? { ...nextBase, releaseCadence: "Weekly release", releaseIntervalDays: 7 }
            : field === "episodeCount" && Number(value) <= 1
              ? { ...nextBase, releaseCadence: "One-off / special", releaseIntervalDays: 0 }
              : nextBase;
        const calculatedDates = calculateSchedule(next, current.scheduleDefaults, editor);
        return { ...next, calculatedDates, unknownDataWarnings: calculatedDates.warnings };
      })
    }));
  }


  function renderProductionOccurrence(occurrence: ScheduleOccurrence) {
    const colour = occurrence.schedule.scheduleColor || defaultProductionColor;
    return (
      <button
        className="calendar-project production-project"
        draggable
        key={occurrence.id}
        type="button"
        title={`${occurrence.schedule.title} episode ${occurrence.episodeNumber}`}
        style={{ background: colour }}
        onClick={(event) => {
          event.stopPropagation();
          setSelectedScheduleId(occurrence.schedule.id);
          setPreviewOccurrenceId((current) => current === occurrence.id ? "" : occurrence.id);
        }}
        onDoubleClick={(event) => {
          event.stopPropagation();
          navigate(`/schedule/${occurrence.schedule.id}`);
        }}
        onDragStart={(event) => event.dataTransfer.setData("text/plain", `schedule:${occurrence.schedule.id}`)}
      >
        {occurrence.schedule.title}
        {(occurrence.schedule.episodeCount ?? 1) > 1 ? ` E${occurrence.episodeNumber}` : ""}
        {previewOccurrenceId === occurrence.id ? (
          <span className="schedule-popover" role="status">
            <strong>{occurrence.schedule.title}</strong>
            <small>{formatDate(occurrence.date)} / {occurrence.schedule.releaseChannel ?? "Release channel unknown"}</small>
            <em>Double tap to open production file.</em>
          </span>
        ) : null}
      </button>
    );
  }

  function renderMarketingOccurrence(occurrence: MarketingOccurrence) {
    return (
      <button
        className="calendar-project marketing-project"
        draggable
        key={occurrence.id}
        type="button"
        title={`${occurrence.plan.title} social post ${occurrence.postNumber}`}
        style={{ background: occurrence.plan.scheduleColor || defaultMarketingColor }}
        onClick={(event) => {
          event.stopPropagation();
          setPreviewOccurrenceId((current) => current === occurrence.id ? "" : occurrence.id);
        }}
        onDoubleClick={(event) => {
          event.stopPropagation();
          navigate(`/marketing/${occurrence.plan.id}`);
        }}
        onDragStart={(event) => event.dataTransfer.setData("text/plain", `marketing:${occurrence.plan.id}`)}
      >
        Social: {occurrence.plan.title}
        {previewOccurrenceId === occurrence.id ? (
          <span className="schedule-popover marketing-popover" role="status">
            <strong>{occurrence.plan.title}</strong>
            <small>{occurrence.plan.platforms.join(" / ")} / post {occurrence.postNumber}</small>
            <em>Double tap to open social plan.</em>
          </span>
        ) : null}
      </button>
    );
  }

  return (
    <section className="page-stack">
      {showHeader ? (
        <PageHeader
          title="Production Schedule"
          body="Year-view production and marketing planner."
        />
      ) : null}
      <div className="schedule-toolbar schedule-toolbar-stacked">
        <div className="schedule-year-controls">
          <button className="secondary" type="button" onClick={() => setCalendarYear((year) => year - 1)}>
            Previous Year
          </button>
          <strong>{calendarYear}</strong>
          <button className="secondary" type="button" onClick={() => setCalendarYear((year) => year + 1)}>
            Next Year
          </button>
        </div>
        <div className="segmented compact-segmented" aria-label="Schedule overlay">
          {scheduleOverlayOptions.map((option) => (
            <button
              key={option}
              className={scheduleOverlay === option ? "selected" : ""}
              type="button"
              onClick={() => setScheduleOverlay(option)}
            >
              {option}
            </button>
          ))}
        </div>
        <label className="field compact-filter-field">
          <span>Project filter</span>
          <select value={selectedProductionFilter} onChange={(event) => setSelectedProductionFilter(event.target.value)}>
            <option value="all">All productions and social media</option>
            {state.ideas.map((idea) => (
              <option key={idea.id} value={idea.id}>{idea.title}</option>
            ))}
          </select>
          <small>Choose one production to see its production schedule and linked social media plan together.</small>
        </label>
      </div>
      <Panel title="Year view">
        <div className="rotated-year-planner" aria-label={`${calendarYear} year planner with months across the top and weekdays down the side`}>
          <div className="rotated-year-grid">
            <span className="rotated-corner" aria-hidden="true">Day</span>
            {monthShortNames.map((monthName) => (
              <span className="rotated-month-head" key={monthName}>{monthName}</span>
            ))}
            {getPortraitYearSlots(calendarYear).map((row) => (
              <div className="rotated-year-row" key={`week-slot-${row.slotIndex}`}>
                <span className="rotated-weekday-label">{row.weekday}</span>
                {row.monthCells.map(({ monthIndex, cell }) => {
                  if (!cell.date || !cell.day) {
                    return (
                      <div
                        className="year-date-chip year-date-chip-empty"
                        key={`${monthIndex}-${cell.id}`}
                        aria-hidden="true"
                      />
                    );
                  }
                  const productionItems = scheduledByDate.get(cell.date) ?? [];
                  const marketingItems = marketingByDate.get(cell.date) ?? [];
                  const hasItems = (showProductions && productionItems.length > 0) || (showMarketing && marketingItems.length > 0);
                  return (
                    <div
                      className={`year-date-chip ${cell.date === todayDate ? "today" : ""} ${hasItems ? "has-items" : ""}`}
                      key={`${monthIndex}-${cell.id}`}
                      role="button"
                      tabIndex={0}
                      aria-label={`${cell.day} ${monthNames[monthIndex]} ${calendarYear}`}
                      onDragOver={(event) => event.preventDefault()}
                      onDrop={(event) => handleDrop(event, cell.date!)}
                    >
                      <span className="year-date-number">{cell.day}</span>
                      <span className="year-date-events">
                        {showProductions ? productionItems.map(renderProductionOccurrence) : null}
                        {showMarketing ? marketingItems.map(renderMarketingOccurrence) : null}
                      </span>
                    </div>
                  );
                })}
              </div>
            ))}
          </div>
        </div>
      </Panel>
      <div className="two-column">
        <Panel title="Unscheduled projects">
          <div className="unscheduled-list">
            {unscheduledProjects.map(({ budget, idea }) => (
              <button
                className="unscheduled-project"
                draggable
                key={budget.id}
                type="button"
                onClick={() => navigate(`/budget/summary/${budget.id}`)}
                onDragStart={(event) => event.dataTransfer.setData("text/plain", `budget:${budget.id}`)}
              >
                <strong>{idea.title}</strong>
                <span>{budget.status}</span>
                <small>Drag onto a calendar day to schedule.</small>
              </button>
            ))}
            {unscheduledProjects.length === 0 ? (
              <EmptyState title="Nothing waiting to schedule" body="Budgeted ideas will appear here until they are placed on the calendar." />
            ) : null}
          </div>
        </Panel>
        <Panel title="Unscheduled social media plans">
          <div className="unscheduled-list">
            {unscheduledMarketingPlans.map((plan) => (
              <button
                className="unscheduled-project unscheduled-marketing-project"
                draggable
                key={plan.id}
                type="button"
                onClick={() => navigate(`/marketing/${plan.id}`)}
                onDragStart={(event) => event.dataTransfer.setData("text/plain", `marketing:${plan.id}`)}
              >
                <span className="record-colour-dot" style={{ background: plan.scheduleColor }} aria-hidden="true" />
                <strong>{plan.title}</strong>
                <span>{plan.platforms.join(" / ")}</span>
                <small>Drag onto a calendar day to schedule the social plan.</small>
              </button>
            ))}
            {unscheduledMarketingPlans.length === 0 ? (
              <EmptyState title="No social plans waiting" body="Marketing plans without a start date will appear here." />
            ) : null}
          </div>
        </Panel>
        <Panel title="Selected project timeline">
          {selectedSchedule && selectedCalculated ? (
            <div className="selected-schedule">
              <div className="action-row">
                <button className="secondary" type="button" onClick={() => navigate(`/schedule/${selectedSchedule.id}`)}>
                  Open Full Schedule
                </button>
              </div>
              <div className="form-grid">
                <Field
                  label="Release date"
                  type="date"
                  value={selectedSchedule.releaseDate}
                  onChange={(value) => updateSelectedSchedule("releaseDate", String(value))}
                />
                <label className="field color-field">
                  <span>Project colour</span>
                  <input
                    type="color"
                    value={selectedSchedule.scheduleColor ?? defaultProductionColor}
                    onChange={(event) => updateSelectedSchedule("scheduleColor", event.target.value)}
                  />
                  <small>This colour appears on the homepage schedule map.</small>
                </label>
                <Field
                  label="Episode count"
                  type="number"
                  value={selectedSchedule.episodeCount}
                  onChange={(value) => updateSelectedSchedule("episodeCount", Number(value))}
                />
                <Field
                  label="Release cadence"
                  type="select"
                  value={selectedSchedule.releaseCadence ?? "One-off / special"}
                  options={releaseCadenceOptions}
                  onChange={(value) => {
                    const cadence = String(value);
                    updateSelectedSchedule("releaseCadence", cadence);
                    updateSelectedSchedule("releaseIntervalDays", cadence === "One-off / special" ? 0 : getReleaseIntervalDays({ ...selectedSchedule, releaseCadence: cadence }));
                  }}
                />
                {selectedSchedule.releaseCadence === "Custom interval" ? (
                  <Field
                    label="Release gap days"
                    type="number"
                    value={selectedSchedule.releaseIntervalDays ?? 7}
                    onChange={(value) => updateSelectedSchedule("releaseIntervalDays", Number(value))}
                  />
                ) : null}
                <Field
                  label="Filming days"
                  type="number"
                  value={selectedSchedule.filmingDays}
                  onChange={(value) => updateSelectedSchedule("filmingDays", Number(value))}
                />
                <Field
                  label="Notes"
                  type="textarea"
                  value={selectedSchedule.notes}
                  onChange={(value) => updateSelectedSchedule("notes", String(value))}
                />
              </div>
              <SchedulePlan schedule={selectedSchedule} calculated={selectedCalculated} />
            </div>
          ) : (
            <EmptyState title="No scheduled project selected" body="Tap a project in the calendar to see its backwards plan." />
          )}
        </Panel>
      </div>
    </section>
  );
}

function SchedulePlan({
  schedule,
  calculated
}: {
  schedule: ScheduleItem;
  calculated: ReturnType<typeof calculateSchedule>;
}) {
  if (calculated.warnings.length > 0) {
    return (
      <div className="warning-list">
        {calculated.warnings.map((warning) => (
          <div key={warning}>{warning}</div>
        ))}
      </div>
    );
  }

  return (
    <dl className="detail-list">
      <span>
        <strong>Release date</strong>
        {formatDate(schedule.releaseDate)}
      </span>
      <span>
        <strong>Release pattern</strong>
        {getReleasePatternLabel(schedule)}
      </span>
      <span>
        <strong>Final delivery deadline</strong>
        {formatDate(calculated.finalDeliveryDeadline)}
      </span>
      <span>
        <strong>Edit completion deadline</strong>
        {formatDate(calculated.editCompletionDeadline)}
      </span>
      <span>
        <strong>Edit start date</strong>
        {formatDate(calculated.editStartDate)}
      </span>
      <span>
        <strong>Media transfer start date</strong>
        {formatDate(calculated.mediaTransferStartDate)}
      </span>
      <span>
        <strong>Filming completion deadline</strong>
        {formatDate(calculated.filmingCompletionDeadline)}
      </span>
      <span>
        <strong>Filming start deadline</strong>
        {formatDate(calculated.filmingStartDeadline)}
      </span>
    </dl>
  );
}

function ScheduleDetailPage({ state, setState, scheduleId, navigate }: PageContext & { scheduleId: string }) {
  const schedule = state.scheduleItems.find((item) => item.id === scheduleId);
  if (!schedule) return <EmptyState title="Schedule item not found" body="Return to the schedule list." />;
  const scheduleRecord = schedule;
  const editor = state.editorProfiles.find((profile) => profile.id === scheduleRecord.editorId);
  const calculated = calculateSchedule(scheduleRecord, state.scheduleDefaults, editor);

  function updateSchedule(field: keyof ScheduleItem, value: AnswerValue) {
    setState((current) => ({
      ...current,
      scheduleItems: current.scheduleItems.map((item) =>
        item.id === scheduleRecord.id
          ? (() => {
              const nextBase = { ...item, [field]: value };
              const next =
                field === "episodeCount" && Number(value) > 1 && (!item.releaseCadence || item.releaseCadence === "One-off / special")
                  ? { ...nextBase, releaseCadence: "Weekly release", releaseIntervalDays: 7 }
                  : field === "episodeCount" && Number(value) <= 1
                    ? { ...nextBase, releaseCadence: "One-off / special", releaseIntervalDays: 0 }
                    : nextBase;
              const calculatedDates = calculateSchedule(next, current.scheduleDefaults, editor);
              return {
                ...next,
                calculatedDates,
                unknownDataWarnings: calculatedDates.warnings
              };
            })()
          : item
      )
    }));
  }

  return (
    <section className="page-stack">
      <PageHeader title={scheduleRecord.title} body="Backward-calculated release plan." />
      <div className="action-row">
        <button className="secondary" type="button" onClick={() => navigate("/schedule")}>
          Back to Schedule
        </button>
      </div>
      <div className="two-column">
        <Panel title="Schedule fields">
          <Field label="Title" value={scheduleRecord.title} onChange={(value) => updateSchedule("title", String(value))} />
          <Field
            label="Release date"
            type="date"
            value={scheduleRecord.releaseDate}
            onChange={(value) => updateSchedule("releaseDate", String(value))}
          />
          <label className="field color-field">
            <span>Project colour</span>
            <input
              type="color"
              value={scheduleRecord.scheduleColor ?? defaultProductionColor}
              onChange={(event) => updateSchedule("scheduleColor", event.target.value)}
            />
            <small>This colour appears on the homepage schedule map.</small>
          </label>
          <Field
            label="Episode count"
            type="number"
            value={scheduleRecord.episodeCount}
            onChange={(value) => updateSchedule("episodeCount", Number(value))}
          />
          <Field
            label="Release cadence"
            type="select"
            value={scheduleRecord.releaseCadence ?? "One-off / special"}
            options={releaseCadenceOptions}
            onChange={(value) => {
              const cadence = String(value);
              updateSchedule("releaseCadence", cadence);
              updateSchedule("releaseIntervalDays", cadence === "One-off / special" ? 0 : getReleaseIntervalDays({ ...scheduleRecord, releaseCadence: cadence }));
            }}
          />
          {scheduleRecord.releaseCadence === "Custom interval" ? (
            <Field
              label="Release gap days"
              type="number"
              value={scheduleRecord.releaseIntervalDays ?? 7}
              onChange={(value) => updateSchedule("releaseIntervalDays", Number(value))}
            />
          ) : null}
          <Field
            label="Filming days"
            type="number"
            value={scheduleRecord.filmingDays}
            onChange={(value) => updateSchedule("filmingDays", Number(value))}
          />
          <Field label="Notes" type="textarea" value={scheduleRecord.notes} onChange={(value) => updateSchedule("notes", String(value))} />
        </Panel>
        <Panel title="Calculated backwards plan">
          <SchedulePlan schedule={scheduleRecord} calculated={calculated} />
        </Panel>
      </div>
    </section>
  );
}

function MessagesPage({ state, currentUser, setState, threadId, navigate }: PageContext & { threadId?: string }) {
  const activeUsers = useMemo(
    () => state.users.filter((user) => user.active && user.loginEnabled),
    [state.users]
  );
  const defaultParticipantIds = useMemo(
    () => Array.from(new Set([currentUser.id, ...activeUsers.map((user) => user.id)])),
    [activeUsers, currentUser.id]
  );
  const [creating, setCreating] = useState(false);
  const [draftBody, setDraftBody] = useState("");
  const [draftCursor, setDraftCursor] = useState(0);
  const composerTextareaRef = useRef<HTMLTextAreaElement | null>(null);
  const [newChat, setNewChat] = useState<{
    participantUserIds: string[];
  }>(() => ({
    participantUserIds: defaultParticipantIds
  }));
  const [ideaDraftOpen, setIdeaDraftOpen] = useState(false);
  const [ideaDraft, setIdeaDraft] = useState<IdeaDraft>(() => makeBlankIdeaDraft());

  useEffect(() => {
    setNewChat((draft) => {
      const allowedIds = new Set(defaultParticipantIds);
      const participantUserIds = Array.from(
        new Set([currentUser.id, ...draft.participantUserIds.filter((id) => allowedIds.has(id))])
      );
      return participantUserIds.join("|") === draft.participantUserIds.join("|")
        ? draft
        : { ...draft, participantUserIds };
    });
  }, [currentUser.id, defaultParticipantIds]);

  useEffect(() => {
    setDraftBody("");
    setDraftCursor(0);
  }, [threadId]);

  const messagesByThread = useMemo(() => {
    const grouped = new Map<string, Message[]>();
    state.messages.forEach((message) => {
      const existing = grouped.get(message.threadId) ?? [];
      existing.push(message);
      grouped.set(message.threadId, existing);
    });
    grouped.forEach((messages, id) => {
      grouped.set(
        id,
        [...messages].sort((a, b) => a.createdAt.localeCompare(b.createdAt))
      );
    });
    return grouped;
  }, [state.messages]);

  const threads = useMemo(
    () =>
      [...state.threads]
        .filter((thread) => !thread.archived && thread.participantUserIds.includes(currentUser.id))
        .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)),
    [currentUser.id, state.threads]
  );
  const selectedThread = threads.find((thread) => thread.id === threadId) ?? threads[0];
  const selectedMessages = selectedThread ? messagesByThread.get(selectedThread.id) ?? [] : [];
  const ideaDraftReady = ideaDraft.conceptDescription.trim().length >= 10;
  const ideaDraftSuggestedTitle = ideaDraft.title.trim() ? "" : suggestIdeaTitle(ideaDraft.conceptDescription);
  const participantUsers = selectedThread
    ? selectedThread.participantUserIds
        .map((id) => state.users.find((user) => user.id === id))
        .filter((user): user is User => Boolean(user))
    : [];
  const mentionableUsers = participantUsers.filter((user) => user.id !== currentUser.id);
  const mentionMatch = getMentionQueryAtCursor(draftBody, draftCursor);
  const mentionSuggestions =
    selectedThread && mentionableUsers.length > 1 && mentionMatch
      ? mentionableUsers.filter((user) => user.displayName.toLowerCase().includes(mentionMatch.query))
      : [];
  const selectedUnreadCount = selectedMessages.filter(
    (message) => isMessageTargetedTo(message, currentUser.id) && message.status !== "read"
  ).length;
  const selectedOtherParticipantIds = newChat.participantUserIds.filter((id) => id !== currentUser.id);
  const everyoneSelected = activeUsers.every((user) => newChat.participantUserIds.includes(user.id));
  const chatGroups = useMemo(() => {
    const profileForUser = (user: User) => state.profiles.find((profile) => profile.id === user.profileId);
    const groups = [
      { id: "admins", label: "Admin", userIds: activeUsers.filter((user) => user.role === "Admin").map((user) => user.id) },
      { id: "staff", label: "Staff", userIds: activeUsers.filter((user) => profileForUser(user)?.profileType === "staff").map((user) => user.id) },
      { id: "contractors", label: "Contractors", userIds: activeUsers.filter((user) => profileForUser(user)?.profileType === "contractor").map((user) => user.id) },
      { id: "suppliers", label: "Suppliers", userIds: activeUsers.filter((user) => profileForUser(user)?.profileType === "supplier").map((user) => user.id) },
      { id: "editors", label: "Editors", userIds: activeUsers.filter((user) => profileForUser(user)?.profileType === "editor").map((user) => user.id) },
      { id: "crew", label: "Crew", userIds: activeUsers.filter((user) => profileForUser(user)?.profileType === "crew").map((user) => user.id) }
    ];
    return groups.filter((group) => group.userIds.some((id) => id !== currentUser.id));
  }, [activeUsers, currentUser.id, state.profiles]);
  const canStartChat = selectedOtherParticipantIds.length > 0;

  function setEveryoneSelected(selected: boolean) {
    setNewChat({ participantUserIds: selected ? defaultParticipantIds : [currentUser.id] });
  }

  function toggleNewChatGroup(userIds: string[]) {
    setNewChat((draft) => {
      const selectedIds = new Set(draft.participantUserIds);
      const selectableIds = userIds.filter((id) => id !== currentUser.id);
      const allSelected = selectableIds.every((id) => selectedIds.has(id));
      selectableIds.forEach((id) => {
        if (allSelected) {
          selectedIds.delete(id);
        } else {
          selectedIds.add(id);
        }
      });
      selectedIds.add(currentUser.id);
      return { participantUserIds: Array.from(selectedIds) };
    });
  }

  function toggleNewChatParticipant(userId: string) {
    if (userId === currentUser.id) return;
    setNewChat((draft) => {
      const selectedIds = new Set(draft.participantUserIds);
      if (selectedIds.has(userId)) {
        selectedIds.delete(userId);
      } else {
        selectedIds.add(userId);
      }
      selectedIds.add(currentUser.id);
      return { participantUserIds: Array.from(selectedIds) };
    });
  }

  function resetNewChat() {
    setNewChat({ participantUserIds: defaultParticipantIds });
  }

  function startChat() {
    if (!canStartChat) return;
    const now = new Date().toISOString();
    const participantUserIds = Array.from(new Set([currentUser.id, ...newChat.participantUserIds]));
    const otherParticipantNames = participantUserIds
      .filter((id) => id !== currentUser.id)
      .map((id) => getUserName(state.users, id));
    const title = otherParticipantNames.length === activeUsers.length - 1
      ? "Everyone"
      : otherParticipantNames.join(", ");
    const thread: ChatThread = {
      id: makeId("thread"),
      title: title || "New chat",
      participantUserIds,
      createdByUserId: currentUser.id,
      createdAt: now,
      updatedAt: now,
      linkedEntityType: "none"
    };
    setState((current) => ({
      ...current,
      threads: [thread, ...current.threads]
    }));
    setCreating(false);
    resetNewChat();
    navigate(`/messages/${thread.id}`);
  }

  function sendMessage() {
    if (!selectedThread || !draftBody.trim()) return;
    const now = new Date().toISOString();
    const toUserIds = selectedThread.participantUserIds.filter((id) => id !== currentUser.id);
    const mentionedUserIds = getMentionedUserIds(draftBody, mentionableUsers);
    const message: Message = {
      id: makeId("msg"),
      threadId: selectedThread.id,
      fromUserId: currentUser.id,
      toUserId: toUserIds[0] ?? currentUser.id,
      toUserIds,
      mentionedUserIds,
      body: draftBody.trim(),
      createdAt: now,
      linkedEntityType: selectedThread.linkedEntityType,
      linkedEntityId: selectedThread.linkedEntityId,
      status: "sent"
    };
    setState((current) => ({
      ...current,
      threads: current.threads.map((thread) =>
        thread.id === selectedThread.id ? { ...thread, updatedAt: now } : thread
      ),
      messages: [...current.messages, message]
    }));
    setDraftBody("");
    setDraftCursor(0);
  }

  function chooseMention(user: User) {
    const next = insertMentionAtCursor(draftBody, draftCursor, user.displayName);
    setDraftBody(next.body);
    setDraftCursor(next.cursor);
    window.setTimeout(() => {
      composerTextareaRef.current?.focus();
      composerTextareaRef.current?.setSelectionRange(next.cursor, next.cursor);
    }, 0);
  }

  function appendDictatedMessage(text: string) {
    const next = draftBody.trim() ? `${draftBody}\n${text}` : text;
    setDraftBody(next);
    setDraftCursor(next.length);
  }

  function markThreadRead() {
    if (!selectedThread) return;
    const now = new Date().toISOString();
    setState((current) => ({
      ...current,
      messages: current.messages.map((message) =>
        message.threadId === selectedThread.id && isMessageTargetedTo(message, currentUser.id)
          ? { ...message, status: "read", readAt: now }
          : message
      )
    }));
  }

  function openIdeaDraftFromChat() {
    if (!selectedThread || selectedMessages.length === 0) return;
    setIdeaDraft(
      buildIdeaDraftFromMessages(
        selectedMessages,
        state.users,
        getThreadDisplayTitle(selectedThread, state)
      )
    );
    setIdeaDraftOpen(true);
  }

  function createIdeaFromChat() {
    if (!selectedThread) return;
    const idea = createIdeaRecordFromDraft(ideaDraft, currentUser);
    if (!idea) return;
    const now = new Date().toISOString();
    const threadParticipantIds = selectedThread.participantUserIds;
    const toUserIds = threadParticipantIds.filter((id) => id !== currentUser.id);
    const chatNote: Message = {
      id: makeId("msg"),
      threadId: selectedThread.id,
      fromUserId: currentUser.id,
      toUserId: toUserIds[0] ?? currentUser.id,
      toUserIds,
      mentionedUserIds: [],
      body: `Created idea from this chat: ${idea.title}`,
      createdAt: now,
      linkedEntityType: "idea",
      linkedEntityId: idea.id,
      status: "sent"
    };
    setState((current) => ({
      ...current,
      ideas: [idea, ...current.ideas],
      threads: current.threads.map((thread) =>
        thread.id === selectedThread.id
          ? {
              ...thread,
              title: idea.title,
              linkedEntityType: "idea",
              linkedEntityId: idea.id,
              updatedAt: now
            }
          : thread
      ),
      messages: [...current.messages, chatNote]
    }));
    setIdeaDraftOpen(false);
    setIdeaDraft(makeBlankIdeaDraft());
    navigate(`/ideas/${idea.id}`);
  }

  return (
    <section className="page-stack">
      <PageHeader title="Internal Messages" body="Inbox-style chats for production conversations and approvals." />
      <div className="messages-layout">
        <aside className="chat-sidebar" aria-label="Chat list">
          <div className="chat-sidebar-header">
            <h3>Chats</h3>
            <button className="primary" type="button" onClick={() => setCreating(true)}>
              New Chat
            </button>
          </div>
          {creating ? (
            <div className="new-chat-panel compact-new-chat-panel">
              <div className="modal-header compact-chat-create-header">
                <div>
                  <strong>New Chat</strong>
                  <span>Select everyone, groups, or individual team members.</span>
                </div>
                <CloseIconButton onClick={() => { setCreating(false); resetNewChat(); }} />
              </div>
              <div className="chat-recipient-picker" aria-label="Chat recipients">
                <label className="chat-check-row everyone-row">
                  <input
                    type="checkbox"
                    checked={everyoneSelected}
                    onChange={(event) => setEveryoneSelected(event.target.checked)}
                  />
                  <span>Everyone</span>
                </label>
                <div className="chat-group-section">
                  <strong>Groups</strong>
                  <div className="chat-checkbox-grid">
                    {chatGroups.map((group) => {
                      const selectableIds = group.userIds.filter((id) => id !== currentUser.id);
                      const checked = selectableIds.length > 0 && selectableIds.every((id) => newChat.participantUserIds.includes(id));
                      return (
                        <label className="chat-check-row" key={group.id}>
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() => toggleNewChatGroup(group.userIds)}
                          />
                          <span>{group.label}</span>
                        </label>
                      );
                    })}
                  </div>
                </div>
                <div className="chat-group-section">
                  <strong>Team Members</strong>
                  <div className="chat-checkbox-grid">
                    {activeUsers
                      .filter((user) => user.id !== currentUser.id)
                      .map((user) => (
                        <label className="chat-check-row" key={user.id}>
                          <input
                            type="checkbox"
                            checked={newChat.participantUserIds.includes(user.id)}
                            onChange={() => toggleNewChatParticipant(user.id)}
                          />
                          <span>{user.displayName}</span>
                        </label>
                      ))}
                  </div>
                </div>
              </div>
              <button className="primary" type="button" disabled={!canStartChat} onClick={startChat}>
                Start Chat
              </button>
            </div>
          ) : null}
          <div className="chat-list">
            {threads.map((thread) => {
              const threadMessages = messagesByThread.get(thread.id) ?? [];
              const lastMessage = threadMessages[threadMessages.length - 1];
              const threadUnread = threadMessages.filter(
                (message) => isMessageTargetedTo(message, currentUser.id) && message.status !== "read"
              );
              const hasPersonalMention = threadUnread.some((message) =>
                message.mentionedUserIds?.includes(currentUser.id)
              );
              const participantNames = thread.participantUserIds
                .filter((id) => id !== currentUser.id)
                .map((id) => getUserName(state.users, id))
                .join(", ");
              return (
                <button
                  className={selectedThread?.id === thread.id ? "chat-row active" : "chat-row"}
                  key={thread.id}
                  type="button"
                  onClick={() => navigate(`/messages/${thread.id}`)}
                >
                  <span className="chat-row-top">
                    <strong>{getThreadDisplayTitle(thread, state)}</strong>
                    {threadUnread.length > 0 ? <b>{threadUnread.length}</b> : null}
                  </span>
                  <span>{participantNames || currentUser.displayName}</span>
                  <small>{lastMessage?.body ?? "No messages yet"}</small>
                  {hasPersonalMention ? <em className="mention-badge">Mentioned you</em> : null}
                </button>
              );
            })}
            {threads.length === 0 ? (
              <EmptyState title="No chats yet" body="Start a chat to create the first internal thread." />
            ) : null}
          </div>
        </aside>
        <section className="chat-detail" aria-label="Selected conversation">
          {selectedThread ? (
            <>
              <header className="chat-header compact-thread-header">
                <div className="thread-title-block">
                  <h3>{getThreadDisplayTitle(selectedThread, state)}</h3>
                  <span>Chat Members: {participantUsers.map((user) => user.displayName).join(", ")}</span>
                </div>
                <button
                  className="secondary square-chat-action"
                  type="button"
                  disabled={selectedMessages.length === 0}
                  onClick={openIdeaDraftFromChat}
                >
                  Create Idea
                </button>
                {selectedUnreadCount > 0 ? (
                  <button className="secondary square-chat-action" type="button" onClick={markThreadRead}>
                    Mark Read
                  </button>
                ) : null}
              </header>
              <div className="conversation-body">
                {selectedMessages.map((message) => {
                  const senderName = getUserName(state.users, message.fromUserId);
                  const personallyMentioned = message.mentionedUserIds?.includes(currentUser.id) ?? false;
                  return (
                    <article
                      className={message.fromUserId === currentUser.id ? "message own" : "message"}
                      key={message.id}
                    >
                      <strong>{senderName}</strong>
                      <p>{message.body}</p>
                      <small>
                        {personallyMentioned ? "Mentioned you - " : ""}
                        {new Date(message.createdAt).toLocaleString("en-GB", {
                          dateStyle: "medium",
                          timeStyle: "short"
                        })}
                      </small>
                    </article>
                  );
                })}
                {selectedMessages.length === 0 ? (
                  <EmptyState title="No messages yet" body="Send the first message in this chat." />
                ) : null}
              </div>
              <div className="message-composer">
                <label className="field mention-field">
                  <span>Message</span>
                  <div className="dictation-wrap textarea-wrap">
                    <textarea
                      ref={composerTextareaRef}
                      value={draftBody}
                      onChange={(event) => {
                        setDraftBody(event.target.value);
                        setDraftCursor(event.target.selectionStart ?? event.target.value.length);
                      }}
                      onClick={(event) => setDraftCursor(event.currentTarget.selectionStart)}
                      onKeyUp={(event) => setDraftCursor(event.currentTarget.selectionStart)}
                    />
                    <SpeechInput onText={appendDictatedMessage} />
                  </div>
                  {mentionSuggestions.length > 0 ? (
                    <div className="mention-menu">
                      {mentionSuggestions.map((user) => (
                        <button
                          key={user.id}
                          type="button"
                          onClick={() => chooseMention(user)}
                        >
                          @{user.displayName}
                        </button>
                      ))}
                    </div>
                  ) : null}
                </label>
                <button className="primary" type="button" disabled={!draftBody.trim()} onClick={sendMessage}>
                  Send Message
                </button>
              </div>
            </>
          ) : (
            <EmptyState title="No chat selected" body="Start a chat from the inbox list." />
          )}
        </section>
      </div>
      {ideaDraftOpen ? (
        <div className="modal-backdrop" role="presentation">
          <section className="modal-window" role="dialog" aria-modal="true" aria-labelledby="chat-idea-title">
            <div className="modal-header">
              <h3 id="chat-idea-title">Create Idea From Chat</h3>
              <CloseIconButton onClick={() => setIdeaDraftOpen(false)} />
            </div>
            <div className="form-grid">
              <Field
                label="Title"
                value={ideaDraft.title}
                onChange={(value) => setIdeaDraft({ ...ideaDraft, title: String(value) })}
                help={
                  ideaDraftSuggestedTitle && ideaDraftReady
                    ? `Suggested title: ${ideaDraftSuggestedTitle}`
                    : "The chat summary can use a placeholder title until you refine it."
                }
              />
              <Field
                label="Short pitch"
                value={ideaDraft.shortPitch}
                onChange={(value) => setIdeaDraft({ ...ideaDraft, shortPitch: String(value) })}
              />
              <Field
                label="Concept description"
                type="textarea"
                required
                value={ideaDraft.conceptDescription}
                onChange={(value) => setIdeaDraft({ ...ideaDraft, conceptDescription: String(value) })}
                help="Pulled from the message chain. Edit this before creating the idea if needed."
              />
              <Field
                label="Production format"
                type="select"
                value={ideaDraft.productionFormat}
                options={[
                  "Studio video episode",
                  "Sketch/comedy video",
                  "Documentary/interview",
                  "Live event recording",
                  "Promotional video",
                  "Trailer/teaser",
                  "Social campaign",
                  "Audio-first production with video assets",
                  "Other / unsure"
                ]}
                onChange={(value) => setIdeaDraft({ ...ideaDraft, productionFormat: String(value) })}
              />
              <Field
                label="Intended release channel"
                value={ideaDraft.intendedReleaseChannel}
                onChange={(value) => setIdeaDraft({ ...ideaDraft, intendedReleaseChannel: String(value) })}
              />
              <Field
                label="Marketing strategy"
                value={ideaDraft.marketingStrategy}
                onChange={(value) => setIdeaDraft({ ...ideaDraft, marketingStrategy: String(value) })}
              />
              <Field
                label="Notes"
                type="textarea"
                value={ideaDraft.notes}
                onChange={(value) => setIdeaDraft({ ...ideaDraft, notes: String(value) })}
              />
            </div>
            <div className="action-row">
              <button className="primary" type="button" disabled={!ideaDraftReady} onClick={createIdeaFromChat}>
                Create Idea
              </button>
              <span className="inline-hint">
                {ideaDraftReady ? "Ready to create from this chat." : "The concept description needs at least 10 characters."}
              </span>
            </div>
          </section>
        </div>
      ) : null}
    </section>
  );
}

function AdminPage({ navigate }: PageContext) {
  return (
    <section className="page-stack">
      <PageHeader title="Admin Settings" body="Choose an admin area to manage." />
      <div className="module-grid admin-landing-grid">
        <ButtonLink to="/admin/users" onNavigate={navigate} variant="secondary">
          People and Logins
        </ButtonLink>
        <ButtonLink to="/admin/rates" onNavigate={navigate} variant="secondary">
          Budget Rate Card
        </ButtonLink>
        <ButtonLink to="/admin/equipment" onNavigate={navigate} variant="secondary">
          Equipment Catalogue
        </ButtonLink>
        <ButtonLink to="/admin/suppliers" onNavigate={navigate} variant="secondary">
          Suppliers and Contacts
        </ButtonLink>
        <ButtonLink to="/admin/scheduling-defaults" onNavigate={navigate} variant="secondary">
          Scheduling Defaults
        </ButtonLink>
      </div>
    </section>
  );
}

function makeBlankProfileDraft() {
  return {
    nickname: "",
    legalFirstName: "",
    legalMiddleNames: "",
    legalLastName: "",
    pronouns: "",
    pronounsOther: "",
    roleTitle: "",
    profileType: "staff" as StaffProfileType,
    email: "",
    phone: "",
    address: "",
    addressLine1: "",
    postcode: "",
    country: "United Kingdom",
    dateOfBirth: "",
    dayRate: 0,
    allergies: "",
    allergyTags: [] as string[],
    allergyNotes: "",
    dietaryRequirements: "",
    dietaryTags: [] as string[],
    dietaryNotes: "",
    medicalDetails: "",
    medicalTags: [] as string[],
    medicalNotes: "",
    emergencyContactName: "",
    emergencyContactPhone: "",
    emergencyContactRelationship: "",
    notes: "",
    createLogin: false,
    username: "",
    role: "Producer/User" as UserRole,
    initialPassword: ""
  };
}


function formatTagsWithNotes(tags?: string[], notes?: string): string {
  const items = [...(tags ?? [])];
  if (notes?.trim()) items.push(notes.trim());
  return items.length ? items.join("; ") : "";
}

function ProfileTypeSelect({ value, onChange }: { value: StaffProfileType; onChange: (value: StaffProfileType) => void }) {
  return (
    <label className="field">
      <span>Profile Type</span>
      <select aria-label="Profile Type" value={value} onChange={(event) => onChange(event.target.value as StaffProfileType)}>
        {profileTypeOptions.map((option) => (
          <option key={option.value} value={option.value}>{option.label}</option>
        ))}
      </select>
    </label>
  );
}

function DateOfBirthPicker({ value, onChange }: { value?: string; onChange: (value: string) => void }) {
  const currentYear = new Date().getFullYear();
  const selected = value ? new Date(`${value}T12:00:00`) : undefined;
  const selectedDay = selected && !Number.isNaN(selected.getTime()) ? String(selected.getDate()) : "";
  const selectedMonth = selected && !Number.isNaN(selected.getTime()) ? String(selected.getMonth() + 1) : "";
  const selectedYear = selected && !Number.isNaN(selected.getTime()) ? String(selected.getFullYear()) : "";

  function updateDate(part: "day" | "month" | "year", nextValue: string) {
    const day = part === "day" ? nextValue : selectedDay;
    const month = part === "month" ? nextValue : selectedMonth;
    const year = part === "year" ? nextValue : selectedYear;
    if (!day || !month || !year) {
      onChange("");
      return;
    }
    const date = new Date(Number(year), Number(month) - 1, Number(day), 12);
    if (Number.isNaN(date.getTime())) return;
    onChange(toDateInputValue(date));
  }

  return (
    <label className="field dob-field">
      <span>Date Of Birth</span>
      <div className="dob-selects">
        <select aria-label="Birth day" value={selectedDay} onChange={(event) => updateDate("day", event.target.value)}>
          <option value="">Day</option>
          {Array.from({ length: 31 }, (_, index) => String(index + 1)).map((day) => <option key={day} value={day}>{day}</option>)}
        </select>
        <select aria-label="Birth month" value={selectedMonth} onChange={(event) => updateDate("month", event.target.value)}>
          <option value="">Month</option>
          {monthNames.map((month, index) => <option key={month} value={String(index + 1)}>{month}</option>)}
        </select>
        <select aria-label="Birth year" value={selectedYear} onChange={(event) => updateDate("year", event.target.value)}>
          <option value="">Year</option>
          {Array.from({ length: 100 }, (_, index) => String(currentYear - index)).map((year) => <option key={year} value={year}>{year}</option>)}
        </select>
      </div>
      {value ? <small className="readable-date">{formatDate(value)}</small> : null}
    </label>
  );
}

function AddressFields({
  addressLine1,
  postcode,
  country,
  onChange
}: {
  addressLine1?: string;
  postcode?: string;
  country?: string;
  onChange: (updates: { addressLine1?: string; postcode?: string; country?: string; address?: string }) => void;
}) {
  function update(next: { addressLine1?: string; postcode?: string; country?: string }) {
    const merged = { addressLine1: addressLine1 ?? "", postcode: postcode ?? "", country: country ?? "United Kingdom", ...next };
    onChange({ ...merged, address: [merged.addressLine1, merged.postcode, merged.country].filter(Boolean).join(", ") });
  }
  return (
    <fieldset className="field fieldset address-fieldset">
      <legend>Address</legend>
      <div className="address-grid">
        <label>
          <span>First Line Of Address</span>
          <input value={addressLine1 ?? ""} onChange={(event) => update({ addressLine1: event.target.value })} />
        </label>
        <label>
          <span>Postcode</span>
          <input value={postcode ?? ""} onChange={(event) => update({ postcode: event.target.value })} />
        </label>
        <label>
          <span>Country</span>
          <input value={country ?? "United Kingdom"} onChange={(event) => update({ country: event.target.value })} />
        </label>
      </div>
    </fieldset>
  );
}

function ProfileChoiceModalButton({
  title,
  options,
  selected,
  notes,
  noteLabel,
  onUpdate
}: {
  title: string;
  options: string[];
  selected?: string[];
  notes?: string;
  noteLabel: string;
  onUpdate: (selected: string[], notes: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const [draftSelected, setDraftSelected] = useState<string[]>(selected ?? []);
  const [draftNotes, setDraftNotes] = useState(notes ?? "");

  useEffect(() => {
    if (!open) return;
    setDraftSelected(selected ?? []);
    setDraftNotes(notes ?? "");
  }, [open, selected, notes]);

  function toggle(option: string, checked: boolean) {
    setDraftSelected((current) => checked ? Array.from(new Set([...current, option])) : current.filter((item) => item !== option));
  }

  return (
    <>
      <button className="secondary profile-section-button" type="button" onClick={() => setOpen(true)}>
        <strong>{title}</strong>
        <span>{formatTagsWithNotes(selected, notes) || "Not set"}</span>
      </button>
      {open ? (
        <div className="modal-backdrop nested-modal-backdrop" role="presentation">
          <section className="modal-window profile-choice-modal" role="dialog" aria-modal="true" aria-label={title}>
            <div className="modal-header">
              <h3>{title}</h3>
              <CloseIconButton onClick={() => setOpen(false)} />
            </div>
            <p className="form-help-text">Tick anything the production team should know about so work locations, schedules and duties can be planned safely and fairly.</p>
            <div className="checkbox-grid profile-choice-grid">
              {options.map((option) => (
                <label key={option} className="check-row">
                  <input type="checkbox" checked={draftSelected.includes(option)} onChange={(event) => toggle(option, event.target.checked)} />
                  <span>{option}</span>
                </label>
              ))}
            </div>
            <Field label={noteLabel} type="textarea" value={draftNotes} onChange={(value) => setDraftNotes(String(value))} />
            <div className="action-row">
              <button className="primary" type="button" onClick={() => { onUpdate(draftSelected, draftNotes); setOpen(false); }}>
                Update {title}
              </button>
              <button className="secondary" type="button" onClick={() => setOpen(false)}>Back</button>
            </div>
          </section>
        </div>
      ) : null}
    </>
  );
}

function AdminUsersPage({ state, currentUser, setState }: PageContext) {
  const [creating, setCreating] = useState(false);
  const [selectedProfileId, setSelectedProfileId] = useState("");
  const [editingProfile, setEditingProfile] = useState(false);
  const selectedProfile = state.profiles.find((profile) => profile.id === selectedProfileId);
  const canEditProfiles = currentUser.role === "Admin";
  const [draft, setDraft] = useState(() => makeBlankProfileDraft());

  function slugUsername(name: string) {
    return name.toLowerCase().replace(/[^a-z0-9]+/g, ".").replace(/^\.+|\.+$/g, "");
  }

  async function addProfile() {
    const displayName = getProfileDisplayName(draft);
    if (!displayName) return;
    const now = new Date().toISOString();
    const profileId = makeId("profile");
    const username = draft.username || slugUsername(displayName);
    let firebaseLogin: { uid: string; email: string; username: string } | undefined;

    if (draft.createLogin) {
      try {
        firebaseLogin = await createPlanufAuthUser(username, draft.initialPassword);
      } catch (error) {
        window.alert(error instanceof Error ? error.message : "Could not create the Firebase login.");
        return;
      }
    }

    const userId = firebaseLogin ? makeId("user") : undefined;
    const profile: StaffProfile = {
      id: profileId,
      displayName,
      nickname: draft.nickname,
      legalFirstName: draft.legalFirstName,
      legalMiddleNames: draft.legalMiddleNames,
      legalLastName: draft.legalLastName,
      pronouns: draft.pronouns,
      pronounsOther: draft.pronounsOther,
      profileType: draft.profileType,
      roleTitle: draft.roleTitle || draft.role,
      email: draft.email,
      phone: draft.phone,
      address: [draft.addressLine1, draft.postcode, draft.country].filter(Boolean).join(", "),
      addressLine1: draft.addressLine1,
      postcode: draft.postcode,
      country: draft.country,
      dateOfBirth: draft.dateOfBirth,
      dayRate: Number(draft.dayRate) || 0,
      allergies: draft.allergies,
      allergyTags: draft.allergyTags,
      allergyNotes: draft.allergyNotes,
      dietaryRequirements: draft.dietaryRequirements,
      dietaryTags: draft.dietaryTags,
      dietaryNotes: draft.dietaryNotes,
      medicalDetails: draft.medicalDetails,
      medicalTags: draft.medicalTags,
      medicalNotes: draft.medicalNotes,
      emergencyContactName: draft.emergencyContactName,
      emergencyContactPhone: draft.emergencyContactPhone,
      emergencyContactRelationship: draft.emergencyContactRelationship,
      notes: draft.notes,
      canHaveLogin: true,
      linkedUserId: userId,
      active: true,
      createdAt: now,
      updatedAt: now
    };
    const user: User | undefined = firebaseLogin && userId
      ? {
          id: userId,
          profileId,
          displayName,
          username: firebaseLogin.username,
          authEmail: firebaseLogin.email,
          role: draft.role,
          active: true,
          loginEnabled: true,
          passwordResetRequired: true,
          passwordUpdatedAt: draft.initialPassword ? now : undefined,
          firebaseAuthUid: firebaseLogin.uid
        }
      : undefined;
    setState((current) => ({
      ...current,
      profiles: [...current.profiles, profile],
      users: user ? [...current.users, user] : current.users
    }));
    setSelectedProfileId(profile.id);
    setDraft(makeBlankProfileDraft());
    setCreating(false);
    setEditingProfile(false);
  }

  async function createLoginForProfile(profileId: string) {
    const profile = state.profiles.find((item) => item.id === profileId);
    if (!profile || profile.linkedUserId) return;
    const proposedUsername = slugUsername(profile.displayName);
    const username = window.prompt("Username for this login", proposedUsername)?.trim() || proposedUsername;
    const temporaryPassword = window.prompt("Temporary password for this user. Firebase requires at least 6 characters.") ?? "";
    if (!temporaryPassword) return;
    let firebaseLogin: { uid: string; email: string; username: string };
    try {
      firebaseLogin = await createPlanufAuthUser(username, temporaryPassword);
    } catch (error) {
      window.alert(error instanceof Error ? error.message : "Could not create the Firebase login.");
      return;
    }
    const userId = makeId("user");
    const now = new Date().toISOString();
    const user: User = {
      id: userId,
      profileId: profile.id,
      displayName: profile.displayName,
      username: firebaseLogin.username,
      authEmail: firebaseLogin.email,
      role: profile.profileType === "editor" || profile.profileType === "crew" ? "Producer/User" : "Reviewer",
      active: true,
      loginEnabled: true,
      passwordResetRequired: true,
      passwordUpdatedAt: now,
      firebaseAuthUid: firebaseLogin.uid
    };
    setState((current) => ({
      ...current,
      profiles: current.profiles.map((item) =>
        item.id === profile.id ? { ...item, linkedUserId: userId, updatedAt: now } : item
      ),
      users: [...current.users, user]
    }));
  }

  function updateSelectedProfile(updates: Partial<StaffProfile>) {
    if (!selectedProfile) return;
    const now = new Date().toISOString();
    const shouldUpdateProfileName = [
      "displayName",
      "nickname",
      "legalFirstName",
      "legalMiddleNames",
      "legalLastName"
    ].some((field) => Object.prototype.hasOwnProperty.call(updates, field));

    setState((current) => {
      const profiles = current.profiles.map((profile) => {
        if (profile.id !== selectedProfile.id) return profile;
        const nextProfile = { ...profile, ...updates, updatedAt: now };
        return {
          ...nextProfile,
          displayName: shouldUpdateProfileName ? getProfileDisplayName(nextProfile) : nextProfile.displayName
        };
      });
      const nextSelectedProfile = profiles.find((profile) => profile.id === selectedProfile.id);
      const nextDisplayName = nextSelectedProfile?.displayName;

      return {
        ...current,
        profiles,
        users: current.users.map((user) =>
          user.profileId === selectedProfile.id && nextDisplayName
            ? { ...user, displayName: nextDisplayName }
            : user
        ),
        editorProfiles: current.editorProfiles.map((editor) =>
          editor.profileId === selectedProfile.id
            ? {
                ...editor,
                name: nextDisplayName ?? editor.name,
                role: updates.roleTitle ?? editor.role
              }
            : editor
        )
      };
    });
  }

  async function uploadSelectedProfileImage(files: FileList | null) {
    if (!selectedProfile) return;
    const file = files?.[0];
    if (!file) return;
    const linkedUser = state.users.find((user) => user.id === selectedProfile.linkedUserId);
    const profileMediaOwnerId = linkedUser?.id ?? selectedProfile.id;
    const attachmentId = makeId("profile-media");
    let storagePath: string | undefined;
    let downloadUrl: string | undefined;
    let dataUrl: string | undefined;
    try {
      const uploaded = await uploadProfileMedia(profileMediaOwnerId, attachmentId, file);
      storagePath = uploaded.storagePath;
      downloadUrl = uploaded.downloadUrl;
    } catch (error) {
      console.error("Profile image Firebase upload failed; keeping local fallback preview.", error);
      dataUrl = await readFileAsDataUrl(file);
    }
    updateSelectedProfile({
      profileImageName: file.name,
      profileImageMimeType: file.type,
      profileImageSizeBytes: file.size,
      profileImageStoragePath: storagePath,
      profileImageDownloadUrl: downloadUrl,
      profileImageDataUrl: dataUrl
    });
  }

  function openProfile(profileId: string) {
    setSelectedProfileId(profileId);
    setEditingProfile(false);
  }

  const selectedLinkedUser = selectedProfile
    ? state.users.find((user) => user.id === selectedProfile.linkedUserId)
    : undefined;

  return (
    <section className="page-stack">
      <PageHeader
        title="People and Logins"
        body="Create profiles for staff, editors and contractors, then attach app logins only when needed."
      />
      <div className="action-row">
        {canEditProfiles ? (
          <button className="primary" type="button" onClick={() => setCreating(true)}>
            Create Profile
          </button>
        ) : null}
      </div>
      <Panel title="Profiles">
        <div className="record-list">
          {state.profiles.map((profile) => {
            const linkedUser = state.users.find((user) => user.id === profile.linkedUserId);
            return (
              <button
                key={profile.id}
                className="record-row profile-record"
                type="button"
                onClick={() => openProfile(profile.id)}
              >
                <strong>{profile.displayName}</strong>
                <span>
                  {profile.roleTitle} - {profileTypeOptions.find((option) => option.value === profile.profileType)?.label ?? profile.profileType}
                </span>
                <small>
                  {linkedUser ? `Login: ${linkedUser.username} / ${linkedUser.role}` : "Profile only"}
                </small>
              </button>
            );
          })}
        </div>
      </Panel>
      {creating ? (
        <div className="modal-backdrop" role="presentation">
          <section className="modal-window profile-modal" role="dialog" aria-modal="true" aria-labelledby="create-profile-title">
            <div className="modal-header">
              <h3 id="create-profile-title">Create Profile</h3>
              <CloseIconButton onClick={() => setCreating(false)} />
            </div>
            <div className="form-grid">
              <Field
                label="Profile Name"
                value={draft.nickname}
                onChange={(value) => setDraft({ ...draft, nickname: String(value) })}
                help="Used as the visible profile name across the app."
              />
              <Field
                label="First Name"
                value={draft.legalFirstName}
                onChange={(value) => setDraft({ ...draft, legalFirstName: String(value) })}
              />
              <Field
                label="Middle Names"
                value={draft.legalMiddleNames}
                onChange={(value) => setDraft({ ...draft, legalMiddleNames: String(value) })}
              />
              <Field
                label="Last Name"
                value={draft.legalLastName}
                onChange={(value) => setDraft({ ...draft, legalLastName: String(value) })}
              />
              <Field
                label="Pronouns"
                type="select"
                value={draft.pronouns}
                options={pronounOptions}
                onChange={(value) =>
                  setDraft({
                    ...draft,
                    pronouns: String(value),
                    pronounsOther: String(value) === "Other" ? draft.pronounsOther : ""
                  })
                }
              />
              {draft.pronouns === "Other" ? (
                <Field
                  label="Pronouns - other"
                  value={draft.pronounsOther}
                  onChange={(value) => setDraft({ ...draft, pronounsOther: String(value) })}
                />
              ) : null}
              <Field
                label="Role title"
                value={draft.roleTitle}
                onChange={(value) => setDraft({ ...draft, roleTitle: String(value) })}
              />
              <ProfileTypeSelect value={draft.profileType} onChange={(value) => setDraft({ ...draft, profileType: value })} />
              <Field label="Email" value={draft.email} onChange={(value) => setDraft({ ...draft, email: String(value) })} />
              <Field label="Phone" value={draft.phone} onChange={(value) => setDraft({ ...draft, phone: String(value) })} />
              <AddressFields
                addressLine1={draft.addressLine1}
                postcode={draft.postcode}
                country={draft.country}
                onChange={(updates) => setDraft({ ...draft, ...updates })}
              />
              <DateOfBirthPicker value={draft.dateOfBirth} onChange={(value) => setDraft({ ...draft, dateOfBirth: value })} />
              <Field
                label="Day Rate"
                type="number"
                value={draft.dayRate}
                onChange={(value) => setDraft({ ...draft, dayRate: Number(value) })}
              />
              <div className="profile-section-buttons">
                <ProfileChoiceModalButton
                  title="Allergies"
                  options={keyAllergenOptions}
                  selected={draft.allergyTags}
                  notes={draft.allergyNotes}
                  noteLabel="Additional Allergies Or Notes"
                  onUpdate={(tags, notes) => setDraft({ ...draft, allergyTags: tags, allergyNotes: notes, allergies: formatTagsWithNotes(tags, notes) })}
                />
                <ProfileChoiceModalButton
                  title="Dietary Requirements"
                  options={dietaryRequirementOptions}
                  selected={draft.dietaryTags}
                  notes={draft.dietaryNotes}
                  noteLabel="Additional Dietary Requirements Or Notes"
                  onUpdate={(tags, notes) => setDraft({ ...draft, dietaryTags: tags, dietaryNotes: notes, dietaryRequirements: formatTagsWithNotes(tags, notes) })}
                />
                <ProfileChoiceModalButton
                  title="Medical Details"
                  options={medicalDetailOptions}
                  selected={draft.medicalTags}
                  notes={draft.medicalNotes}
                  noteLabel="Additional Medical Details Or Notes"
                  onUpdate={(tags, notes) => setDraft({ ...draft, medicalTags: tags, medicalNotes: notes, medicalDetails: formatTagsWithNotes(tags, notes) })}
                />
              </div>
              <Field
                label="Emergency contact name"
                value={draft.emergencyContactName}
                onChange={(value) => setDraft({ ...draft, emergencyContactName: String(value) })}
              />
              <Field
                label="Emergency contact phone"
                value={draft.emergencyContactPhone}
                onChange={(value) => setDraft({ ...draft, emergencyContactPhone: String(value) })}
              />
              <Field
                label="Emergency contact relationship"
                value={draft.emergencyContactRelationship}
                onChange={(value) => setDraft({ ...draft, emergencyContactRelationship: String(value) })}
              />
              <Field
                label="Notes"
                type="textarea"
                value={draft.notes}
                onChange={(value) => setDraft({ ...draft, notes: String(value) })}
              />
              <label className="check-row login-check">
                <input
                  type="checkbox"
                  checked={draft.createLogin}
                  onChange={(event) => setDraft({ ...draft, createLogin: event.target.checked })}
                />
                <span>Create login for this profile</span>
              </label>
              {draft.createLogin ? (
                <>
                  <Field
                    label="Username"
                    value={draft.username}
                    onChange={(value) => setDraft({ ...draft, username: String(value) })}
                  />
                  <Field
                    label="Initial temporary password"
                    value={draft.initialPassword}
                    onChange={(value) => setDraft({ ...draft, initialPassword: String(value) })}
                    help={`This creates a hidden Firebase Auth email: ${draft.username || slugUsername(getProfileDisplayName(draft) || "username")}@planuf.org`}
                  />
                  <Field
                    label="Role"
                    type="select"
                    value={draft.role}
                    options={["Admin", "Producer/User", "Reviewer"]}
                    onChange={(value) => setDraft({ ...draft, role: value as UserRole })}
                  />
                </>
              ) : null}
            </div>
            <div className="action-row">
              <button className="primary" type="button" onClick={() => void addProfile()}>
                Create Profile
              </button>
            </div>
          </section>
        </div>
      ) : null}
      {selectedProfile ? (
        <div className="modal-backdrop" role="presentation">
          <section className="modal-window profile-modal" role="dialog" aria-modal="true" aria-labelledby="profile-detail-title">
            <div className="modal-header profile-detail-header">
              <div className="profile-title-row">
                {getProfileImageSource(selectedProfile) ? (
                  <img className="profile-detail-photo" src={getProfileImageSource(selectedProfile)} alt={`${selectedProfile.displayName} profile`} />
                ) : (
                  <span className="profile-detail-photo placeholder-photo">{getDisplayInitials(selectedProfile.displayName)}</span>
                )}
                <div>
                  <h3 id="profile-detail-title">{selectedProfile.displayName}</h3>
                  <span>{selectedProfile.roleTitle || selectedProfile.profileType}</span>
                </div>
              </div>
              <div className="profile-actions">
                {canEditProfiles ? (
                  <>
                    <button
                      className={`icon-button cog-button ${editingProfile ? "active" : ""}`}
                      type="button"
                      aria-label={editingProfile ? "Profile settings open" : "Edit profile"}
                      title="Settings"
                      onClick={() => setEditingProfile(true)}
                    >
                      <span className="cog-mark" aria-hidden="true" />
                    </button>
                    {editingProfile ? (
                      <button
                        className="primary compact-update-button"
                        type="button"
                        onClick={() => setEditingProfile(false)}
                      >
                        Update
                      </button>
                    ) : null}
                  </>
                ) : null}
                <CloseIconButton onClick={() => setSelectedProfileId("")} />
              </div>
            </div>
            {editingProfile && canEditProfiles ? (
              <div className="profile-editor">
                <div className="form-grid">
                  <Field
                    label="Profile Name"
                    value={selectedProfile.nickname ?? ""}
                    onChange={(value) => updateSelectedProfile({ nickname: String(value) })}
                    help="Used as the visible profile name across the app."
                  />
                  <label className="field">
                    <span>Profile Image</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(event) => {
                        void uploadSelectedProfileImage(event.target.files);
                        event.currentTarget.value = "";
                      }}
                    />
                    <small>Uploads to Firebase Storage under profileMedia for this user/profile.</small>
                  </label>
                  <Field
                    label="First Name"
                    value={selectedProfile.legalFirstName ?? ""}
                    onChange={(value) => updateSelectedProfile({ legalFirstName: String(value) })}
                  />
                  <Field
                    label="Middle Names"
                    value={selectedProfile.legalMiddleNames ?? ""}
                    onChange={(value) => updateSelectedProfile({ legalMiddleNames: String(value) })}
                  />
                  <Field
                    label="Last Name"
                    value={selectedProfile.legalLastName ?? ""}
                    onChange={(value) => updateSelectedProfile({ legalLastName: String(value) })}
                  />
                  <Field
                    label="Pronouns"
                    type="select"
                    value={selectedProfile.pronouns ?? ""}
                    options={pronounOptions}
                    onChange={(value) =>
                      updateSelectedProfile({
                        pronouns: String(value),
                        pronounsOther: String(value) === "Other" ? selectedProfile.pronounsOther ?? "" : ""
                      })
                    }
                  />
                  {selectedProfile.pronouns === "Other" ? (
                    <Field
                      label="Pronouns - other"
                      value={selectedProfile.pronounsOther ?? ""}
                      onChange={(value) => updateSelectedProfile({ pronounsOther: String(value) })}
                    />
                  ) : null}
                  <Field
                    label="Role title"
                    value={selectedProfile.roleTitle}
                    onChange={(value) => updateSelectedProfile({ roleTitle: String(value) })}
                  />
                  <ProfileTypeSelect value={selectedProfile.profileType} onChange={(value) => updateSelectedProfile({ profileType: value })} />
                  <Field
                    label="Email"
                    value={selectedProfile.email ?? ""}
                    onChange={(value) => updateSelectedProfile({ email: String(value) })}
                  />
                  <Field
                    label="Phone"
                    value={selectedProfile.phone ?? ""}
                    onChange={(value) => updateSelectedProfile({ phone: String(value) })}
                  />
                  <AddressFields
                    addressLine1={selectedProfile.addressLine1 ?? selectedProfile.address ?? ""}
                    postcode={selectedProfile.postcode ?? ""}
                    country={selectedProfile.country ?? "United Kingdom"}
                    onChange={updateSelectedProfile}
                  />
                  <DateOfBirthPicker value={selectedProfile.dateOfBirth ?? ""} onChange={(value) => updateSelectedProfile({ dateOfBirth: value })} />
                  <Field
                    label="Day Rate"
                    type="number"
                    value={selectedProfile.dayRate ?? 0}
                    onChange={(value) => updateSelectedProfile({ dayRate: Number(value) })}
                  />
                  <div className="profile-section-buttons">
                    <ProfileChoiceModalButton
                      title="Allergies"
                      options={keyAllergenOptions}
                      selected={selectedProfile.allergyTags ?? []}
                      notes={selectedProfile.allergyNotes ?? selectedProfile.allergies ?? ""}
                      noteLabel="Additional Allergies Or Notes"
                      onUpdate={(tags, notes) => updateSelectedProfile({ allergyTags: tags, allergyNotes: notes, allergies: formatTagsWithNotes(tags, notes) })}
                    />
                    <ProfileChoiceModalButton
                      title="Dietary Requirements"
                      options={dietaryRequirementOptions}
                      selected={selectedProfile.dietaryTags ?? []}
                      notes={selectedProfile.dietaryNotes ?? selectedProfile.dietaryRequirements ?? ""}
                      noteLabel="Additional Dietary Requirements Or Notes"
                      onUpdate={(tags, notes) => updateSelectedProfile({ dietaryTags: tags, dietaryNotes: notes, dietaryRequirements: formatTagsWithNotes(tags, notes) })}
                    />
                    <ProfileChoiceModalButton
                      title="Medical Details"
                      options={medicalDetailOptions}
                      selected={selectedProfile.medicalTags ?? []}
                      notes={selectedProfile.medicalNotes ?? selectedProfile.medicalDetails ?? ""}
                      noteLabel="Additional Medical Details Or Notes"
                      onUpdate={(tags, notes) => updateSelectedProfile({ medicalTags: tags, medicalNotes: notes, medicalDetails: formatTagsWithNotes(tags, notes) })}
                    />
                  </div>
                  <Field
                    label="Emergency contact name"
                    value={selectedProfile.emergencyContactName ?? ""}
                    onChange={(value) => updateSelectedProfile({ emergencyContactName: String(value) })}
                  />
                  <Field
                    label="Emergency contact phone"
                    value={selectedProfile.emergencyContactPhone ?? ""}
                    onChange={(value) => updateSelectedProfile({ emergencyContactPhone: String(value) })}
                  />
                  <Field
                    label="Emergency contact relationship"
                    value={selectedProfile.emergencyContactRelationship ?? ""}
                    onChange={(value) => updateSelectedProfile({ emergencyContactRelationship: String(value) })}
                  />
                  <Field
                    label="Notes"
                    type="textarea"
                    value={selectedProfile.notes}
                    onChange={(value) => updateSelectedProfile({ notes: String(value) })}
                  />
                </div>
                {!selectedLinkedUser && selectedProfile.canHaveLogin ? (
                  <label className="check-row login-check">
                    <input
                      type="checkbox"
                      checked={false}
                      onChange={(event) => {
                        if (event.target.checked) void createLoginForProfile(selectedProfile.id);
                      }}
                    />
                    <span>Create login for this profile</span>
                  </label>
                ) : null}
              </div>
            ) : (
              <div className="profile-summary-grid">
                <span className="profile-image-summary">
                  <strong>Profile Image</strong>
                  {getProfileImageSource(selectedProfile) ? <img src={getProfileImageSource(selectedProfile)} alt={`${selectedProfile.displayName} profile`} /> : "Not set"}
                </span>
                <span>
                  <strong>Profile Name</strong>
                  {selectedProfile.nickname || selectedProfile.displayName || "Not set"}
                </span>
                <span>
                  <strong>Full Name</strong>
                  {getProfileLegalName(selectedProfile) || "Not set"}
                </span>
                <span>
                  <strong>Pronouns</strong>
                  {getProfilePronouns(selectedProfile) || "Not set"}
                </span>
                <span>
                  <strong>Date of birth</strong>
                  {selectedProfile.dateOfBirth ? formatDate(selectedProfile.dateOfBirth) : "Not set"}
                </span>
                <span>
                  <strong>Contact</strong>
                  {[selectedProfile.email, selectedProfile.phone].filter(Boolean).join(" / ") || "Not set"}
                </span>
                <span>
                  <strong>Rate</strong>
                  {(selectedProfile.dayRate ?? 0) > 0 ? money(selectedProfile.dayRate ?? 0) : "Not set"}
                </span>
                <span>
                  <strong>Dietary</strong>
                  {formatTagsWithNotes(selectedProfile.dietaryTags, selectedProfile.dietaryNotes) || selectedProfile.dietaryRequirements || "Not set"}
                </span>
                <span>
                  <strong>Allergies</strong>
                  {formatTagsWithNotes(selectedProfile.allergyTags, selectedProfile.allergyNotes) || selectedProfile.allergies || "Not set"}
                </span>
                <span>
                  <strong>Medical</strong>
                  {formatTagsWithNotes(selectedProfile.medicalTags, selectedProfile.medicalNotes) || selectedProfile.medicalDetails || "Not set"}
                </span>
                <span>
                  <strong>Emergency contact</strong>
                  {[selectedProfile.emergencyContactName, selectedProfile.emergencyContactPhone].filter(Boolean).join(" / ") || "Not set"}
                </span>
                <span>
                  <strong>Login</strong>
                  {selectedLinkedUser ? `${selectedLinkedUser.username} / ${selectedLinkedUser.role}` : "No login created"}
                </span>
                <span>
                  <strong>Notes</strong>
                  {selectedProfile.notes || "Not set"}
                </span>
              </div>
            )}
          </section>
        </div>
      ) : null}
    </section>
  );
}

function AdminRatesPage({ state, setState }: PageContext) {
  const fixedDefaultKeys = Object.keys(defaultRates).filter((key) => {
    const rate = defaultRates[key];
    const label = rate.label.toLowerCase();
    if (rate.isEquipment) return false;
    if (label.includes("writer") || label.includes("script editor") || label === "editor" || label.includes("editor days")) return false;
    if (label.includes("crew") || label.includes("operator") || label.includes("recordist") || label.includes("gaffer")) return false;
    if (label.includes("colourist") || label.includes("sound editor") || label.includes("voiceover")) return false;
    return true;
  });
  const visibleKeys = Array.from(
    new Set([
      ...fixedDefaultKeys.slice(0, 24),
      ...Object.keys(state.adminRates ?? {}).filter((key) => !defaultRates[key]),
      ...Object.keys(state.adminRateMetadata ?? {}).filter((key) => !defaultRates[key])
    ])
  );
  const categoryOptions = Array.from(
    new Set([
      ...Object.values(defaultRates).map((rate) => rate.category),
      ...Object.values(state.adminRateMetadata ?? {}).map((rate) => rate.category)
    ].filter(Boolean))
  ).sort();
  const [draft, setDraft] = useState({
    label: "",
    category: "Fixed Production Cost",
    newCategory: "",
    unitCost: 0,
    costBasis: "Per day" as RateCostBasis
  });
  const selectedCategory = draft.category === addCategoryOption ? draft.newCategory.trim() : draft.category;

  function updateRate(key: string, value: number) {
    setState((current) => ({
      ...current,
      adminRates: { ...current.adminRates, [key]: value }
    }));
  }

  function addRate() {
    const label = draft.label.trim();
    if (!label || !selectedCategory) return;
    const key = label
      .replace(/[^A-Za-z0-9]+/g, " ")
      .trim()
      .split(/\s+/)
      .map((part, index) => index === 0 ? part.toLowerCase() : `${part[0]?.toUpperCase() ?? ""}${part.slice(1).toLowerCase()}`)
      .join("") || makeId("rate");
    setState((current) => ({
      ...current,
      adminRates: { ...current.adminRates, [key]: Number(draft.unitCost) || 0 },
      adminRateMetadata: {
        ...(current.adminRateMetadata ?? {}),
        [key]: {
          label,
          category: selectedCategory,
          costBasis: draft.costBasis
        }
      }
    }));
    setDraft({ label: "", category: selectedCategory || "Fixed Production Cost", newCategory: "", unitCost: 0, costBasis: "Per day" });
  }

  return (
    <section className="page-stack">
      <PageHeader
        title="Budget Rate Card"
        body="Reusable fixed/default costs only. People rates come from People and Logins; equipment prices come from the Equipment Catalogue."
      />
      <div className="dashboard-grid admin-rate-source-grid">
        <Panel title="Where costs should come from">
          <div className="source-card-list">
            <div className="source-card">
              <strong>People and contractors</strong>
              <span>Writer, editor, script editor, crew and contributor rates should be stored on their person profile, because each person can charge differently.</span>
            </div>
            <div className="source-card">
              <strong>Equipment</strong>
              <span>Cameras, microphones, lighting, drives and other kit should use the Equipment Catalogue purchase/hire prices.</span>
            </div>
            <div className="source-card">
              <strong>Fixed production costs</strong>
              <span>Reusable items like backdrop print costs, licences, QC, captions, thumbnail design or set dressing defaults can live here.</span>
            </div>
          </div>
        </Panel>
        <Panel title="Add new fixed/default rate">
          <div className="form-grid single-column-fields">
            <Field label="Rate name" value={draft.label} onChange={(value) => setDraft({ ...draft, label: String(value) })} />
            <Field
              label="Category"
              type="select"
              value={draft.category}
              options={[...categoryOptions, addCategoryOption]}
              onChange={(value) => setDraft({ ...draft, category: String(value) })}
            />
            {draft.category === addCategoryOption ? (
              <Field
                label="New category"
                value={draft.newCategory}
                onChange={(value) => setDraft({ ...draft, newCategory: String(value) })}
              />
            ) : null}
            <Field
              label="Default cost basis"
              type="select"
              value={draft.costBasis}
              options={rateCostBasisOptions}
              onChange={(value) => setDraft({ ...draft, costBasis: value as RateCostBasis })}
              help="Choose whether this default is a day rate, a total hire cost, or a purchase cost."
            />
            <Field label="Default cost" type="number" value={draft.unitCost} onChange={(value) => setDraft({ ...draft, unitCost: Number(value) })} />
          </div>
          <div className="action-row">
            <button className="primary" type="button" disabled={!draft.label.trim() || !selectedCategory} onClick={addRate}>
              Add Rate
            </button>
          </div>
        </Panel>
      </div>
      <Panel title="Editable fixed/default rates">
        <div className="rate-grid slim-rate-grid">
          {visibleKeys.map((key) => {
            const metadata = state.adminRateMetadata?.[key] ?? (defaultRates[key] ? {
              label: defaultRates[key].label,
              category: defaultRates[key].category,
              costBasis: "Per day" as RateCostBasis
            } : undefined);
            return (
              <Field
                key={key}
                label={metadata?.label ?? prettifyKey(key)}
                type="number"
                value={state.adminRates[key] ?? defaultRates[key]?.unitCost ?? 0}
                onChange={(value) => updateRate(key, Number(value))}
                help={`${metadata?.category ?? "Custom fixed/default rate"} / ${metadata?.costBasis ?? "Cost basis not set"}`}
              />
            );
          })}
        </div>
      </Panel>
    </section>
  );
}

function AdminEquipmentPage({ state, setState }: PageContext) {
  const addCategoryOption = "Add new category...";
  const equipmentCategories = Array.from(
    new Set(state.equipmentCatalogue.map((item) => item.category).filter(Boolean))
  );
  const [draft, setDraft] = useState({
    name: "",
    category: "Camera",
    newCategory: "",
    purchaseCost: 0,
    hireCost: 0,
    status: "hire_required" as ReconciliationStatus
  });
  const selectedCategory = draft.category === addCategoryOption ? draft.newCategory.trim() : draft.category;
  const canAddEquipment = Boolean(draft.name.trim() && selectedCategory);

  function addEquipment() {
    if (!canAddEquipment) return;
    const item: EquipmentItem = {
      id: makeId("eq"),
      name: draft.name.trim(),
      category: selectedCategory,
      purchaseCost: draft.purchaseCost,
      hireCost: draft.hireCost,
      status: draft.status
    };
    setState((current) => ({ ...current, equipmentCatalogue: [...current.equipmentCatalogue, item] }));
    setDraft({
      name: "",
      category: selectedCategory,
      newCategory: "",
      purchaseCost: 0,
      hireCost: 0,
      status: "hire_required"
    });
  }

  return (
    <section className="page-stack">
      <PageHeader title="Equipment Catalogue" body="Admin catalogue and default reconciliation statuses." />
      <div className="two-column">
        <Panel title="Add equipment">
          <Field label="Name" value={draft.name} onChange={(value) => setDraft({ ...draft, name: String(value) })} />
          <Field
            label="Category"
            type="select"
            value={draft.category}
            options={[...equipmentCategories, addCategoryOption]}
            onChange={(value) => setDraft({ ...draft, category: String(value) })}
          />
          {draft.category === addCategoryOption ? (
            <Field
              label="New category"
              value={draft.newCategory}
              onChange={(value) => setDraft({ ...draft, newCategory: String(value) })}
            />
          ) : null}
          <Field
            label="Purchase cost"
            type="number"
            value={draft.purchaseCost}
            onChange={(value) => setDraft({ ...draft, purchaseCost: Number(value) })}
          />
          <Field
            label="Hire cost"
            type="number"
            value={draft.hireCost}
            onChange={(value) => setDraft({ ...draft, hireCost: Number(value) })}
          />
          <label className="field">
            <span>Ownership</span>
            <select
              aria-label="Ownership"
              value={draft.status}
              onChange={(event) => setDraft({ ...draft, status: event.target.value as ReconciliationStatus })}
            >
              {equipmentOwnershipOptions.map((status) => (
                <option key={status} value={status}>
                  {getReconciliationStatusLabel(status)}
                </option>
              ))}
            </select>
          </label>
          <button className="primary" type="button" disabled={!canAddEquipment} onClick={addEquipment}>
            Add Equipment
          </button>
        </Panel>
        <Panel title="Catalogue">
          <div className="record-list">
            {state.equipmentCatalogue.map((item) => (
              <div className="record-row static" key={item.id}>
                <strong>{item.name}</strong>
                <span>{item.category}</span>
                <small>
                  {money(item.purchaseCost)} purchase / {money(item.hireCost)} hire /{" "}
                  {getReconciliationStatusLabel(item.status)}
                </small>
              </div>
            ))}
          </div>
        </Panel>
      </div>
    </section>
  );
}

function AdminSuppliersPage({ state, setState }: PageContext) {
  const [draft, setDraft] = useState({ name: "", type: "", contact: "", notes: "" });
  function addSupplier() {
    if (!draft.name.trim()) return;
    const supplier: Supplier = { id: makeId("supplier"), ...draft };
    setState((current) => ({ ...current, suppliers: [...current.suppliers, supplier] }));
  }
  return (
    <section className="page-stack">
      <PageHeader title="Suppliers and Contacts" body="Prototype supplier list for future crew and vendor matching." />
      <div className="two-column">
        <Panel title="Add supplier">
          <Field label="Name" value={draft.name} onChange={(value) => setDraft({ ...draft, name: String(value) })} />
          <Field label="Type" value={draft.type} onChange={(value) => setDraft({ ...draft, type: String(value) })} />
          <Field
            label="Contact"
            value={draft.contact}
            onChange={(value) => setDraft({ ...draft, contact: String(value) })}
          />
          <Field label="Notes" type="textarea" value={draft.notes} onChange={(value) => setDraft({ ...draft, notes: String(value) })} />
          <button className="primary" type="button" onClick={addSupplier}>
            Add Supplier
          </button>
        </Panel>
        <Panel title="Supplier list">
          <ItemList
            items={state.suppliers.map((supplier) => ({
              id: supplier.id,
              title: supplier.name,
              meta: `${supplier.type} - ${supplier.contact}`,
              onClick: () => undefined
            }))}
          />
        </Panel>
      </div>
    </section>
  );
}

function AdminSchedulingPage({ state, setState }: PageContext) {
  function updateDefault(key: keyof AppState["scheduleDefaults"], value: AnswerValue) {
    setState((current) => ({
      ...current,
      scheduleDefaults: { ...current.scheduleDefaults, [key]: value }
    }));
  }
  return (
    <section className="page-stack">
      <PageHeader title="Scheduling Defaults" body="Admin-editable backward planning assumptions and editor profiles." />
      <div className="two-column">
        <Panel title="Default assumptions">
          {Object.entries(state.scheduleDefaults).map(([key, value]) => (
            <Field
              key={key}
              label={prettifyKey(key)}
              type={typeof value === "number" ? "number" : "text"}
              value={value}
              onChange={(next) => updateDefault(key as keyof AppState["scheduleDefaults"], next)}
            />
          ))}
        </Panel>
        <Panel title="Editor profiles">
          <div className="record-list">
            {state.editorProfiles.map((profile) => (
              <div className="record-row static" key={profile.id}>
                <strong>{profile.name}</strong>
                <span>{profile.speed} episodes per day</span>
                <small>{profile.transferMethod}</small>
              </div>
            ))}
          </div>
        </Panel>
      </div>
    </section>
  );
}

function DevValidationPage() {
  const results = runScenarioTests();
  const passed = results.filter((result) => result.passed).length;
  return (
    <section className="page-stack">
      <PageHeader
        title="Developer Validation"
        body="Scenario tests run against the locked adaptive sets, locked matrix data and budget generation logic."
      />
      <div className="summary-grid">
        <Metric label="Scenarios passed" value={`${passed}/${results.length}`} />
        <Metric label="Validation rules" value={String(validationMatrix.length)} />
        <Metric label="Categories" value={String(validationCategories.length)} />
        <Metric label="Adaptive sets" value={String(adaptiveQuestionSets.length)} />
      </div>
      <Panel title="Scenario results">
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Scenario</th>
                <th>Status</th>
                <th>Triggered sets</th>
                <th>Notes</th>
              </tr>
            </thead>
            <tbody>
              {results.map((result) => (
                <tr key={result.id}>
                  <td>
                    <strong>{result.id}</strong>
                    <span>{result.name}</span>
                  </td>
                  <td>{result.passed ? "PASS" : "FAIL"}</td>
                  <td>{result.triggered.join(", ") || "None"}</td>
                  <td>
                    {[...result.notes, ...result.missingTriggers, ...result.missingBudgetIncludes, ...result.missingRisks]
                      .filter(Boolean)
                      .join("; ")}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Panel>
    </section>
  );
}

function PageHeader({ title, body }: { title: string; body: string }) {
  return (
    <div className="page-header">
      <div>
        <h2>{title}</h2>
        <p>{body}</p>
      </div>
    </div>
  );
}

export default App;
