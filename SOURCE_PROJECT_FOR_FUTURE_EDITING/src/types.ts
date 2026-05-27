export type UserRole = "Admin" | "Producer/User" | "Reviewer";
export type ProductionStatus =
  | "draft"
  | "in_review"
  | "approved"
  | "greenlit"
  | "in_production"
  | "in_post"
  | "completed"
  | "archived";

export type AnswerValue = string | number | boolean | string[] | null | undefined;
export type AnswerMap = Record<string, AnswerValue>;

export type QuestionType =
  | "text"
  | "textarea"
  | "number"
  | "dropdown"
  | "multi-select"
  | "date-or-unsure"
  | "yes-no"
  | "yes-no-unsure"
  | "number-or-unsure"
  | "people-list-or-unsure"
  | "people-roles-list";

export interface RoundOneQuestion {
  id: string;
  label: string;
  type: QuestionType;
  required?: boolean | string;
  requiredIf?: string;
  options?: string[];
  forbiddenOptions?: string[];
  min?: number;
  help?: string;
}

export interface RoundOneSection {
  id: string;
  title: string;
  purpose: string;
  continueButton: string;
  questions: RoundOneQuestion[];
}

export interface AdaptiveQuestionSet {
  id: string;
  title: string;
  category: string;
  triggers: string[];
  mustAsk: string[];
  createsBudgetLines: string[];
  safetyFallback: string[];
}

export interface ValidationRule {
  id: string;
  category: string;
  trigger: string;
  mustAsk: string[];
  mustBudget: string[];
  recommend: string[];
  safetyReview: string[];
  riskFlags: string[];
  adminCheck: string[];
}

export interface ScenarioTest {
  id: string;
  name: string;
  answers: AnswerMap;
  expectedMustTrigger?: string[];
  expectedBudgetIncludes?: string[];
  expectedSafetyReviewIncludes?: string[];
  expectedRecommendations?: string[];
  expectedRisks?: string[];
  expectedAdminBehaviour?: string[];
}

export interface User {
  id: string;
  profileId: string;
  username: string;
  /** Hidden Firebase Auth email generated from the username, e.g. username@planuf.org. */
  authEmail?: string;
  displayName: string;
  role: UserRole;
  active: boolean;
  loginEnabled: boolean;
  passwordResetRequired: boolean;
  passwordUpdatedAt?: string;
  firebaseAuthUid?: string;
}

export type StaffProfileType = "staff" | "contractor" | "supplier" | "editor" | "crew";

export interface StaffProfile {
  id: string;
  displayName: string;
  nickname?: string;
  preferredName?: string;
  legalFirstName?: string;
  legalMiddleNames?: string;
  legalLastName?: string;
  pronouns?: string;
  pronounsOther?: string;
  profileType: StaffProfileType;
  roleTitle: string;
  email?: string;
  phone?: string;
  address?: string;
  addressLine1?: string;
  postcode?: string;
  country?: string;
  dateOfBirth?: string;
  dayRate?: number;
  allergies?: string;
  allergyTags?: string[];
  allergyNotes?: string;
  dietaryRequirements?: string;
  dietaryTags?: string[];
  dietaryNotes?: string;
  medicalDetails?: string;
  medicalTags?: string[];
  medicalNotes?: string;
  emergencyContactName?: string;
  emergencyContactPhone?: string;
  emergencyContactRelationship?: string;
  notes: string;
  profileImageName?: string;
  profileImageMimeType?: string;
  profileImageSizeBytes?: number;
  /** Legacy optional local preview. Image upload is disabled in the Spark build. */
  profileImageDataUrl?: string;
  profileImageStoragePath?: string;
  profileImageDownloadUrl?: string;
  canHaveLogin: boolean;
  linkedUserId?: string;
  active: boolean;
  createdAt: string;
  updatedAt: string;
}

export type IdeaStatus =
  | "Draft idea"
  | "In discussion"
  | "Ready for budget"
  | "Budget in progress"
  | "Budget completed"
  | "Approved for scheduling"
  | "Scheduled"
  | "Archived";

export type SocialPlatform = "Instagram" | "TikTok" | "YouTube Shorts";
export type SocialFrequency = "Daily" | "Every other day" | "Weekly" | "Fortnightly" | "Monthly";

export interface IdeaImageAttachment {
  id: string;
  name: string;
  mimeType: string;
  sizeBytes: number;
  /** Legacy local preview. Image/video upload is disabled in the Spark build. */
  dataUrl?: string;
  /** Legacy storage path from earlier builds. Not used in the Spark build. */
  storagePath?: string;
  /** Legacy external media URL from earlier builds. Not used by new Spark uploads. */
  downloadUrl?: string;
  note?: string;
  createdAt: string;
}

export interface Idea {
  id: string;
  title: string;
  shortPitch: string;
  conceptDescription: string;
  productionFormat: string;
  intendedReleaseChannel: string;
  marketingStrategy: string;
  ownerId: string;
  status: IdeaStatus;
  notes: string;
  attachments?: IdeaImageAttachment[];
  linkedBudgetId?: string;
  linkedScheduleItemId?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Message {
  id: string;
  threadId: string;
  fromUserId: string;
  toUserId: string;
  toUserIds?: string[];
  mentionedUserIds?: string[];
  body: string;
  createdAt: string;
  readAt?: string;
  linkedEntityType: "idea" | "budget" | "schedule" | "marketing" | "none";
  linkedEntityId?: string;
  status: "sent" | "read" | "archived";
}

export interface ChatThread {
  id: string;
  title: string;
  participantUserIds: string[];
  createdByUserId: string;
  createdAt: string;
  updatedAt: string;
  linkedEntityType: "idea" | "budget" | "schedule" | "marketing" | "none";
  linkedEntityId?: string;
  archived?: boolean;
}

export type SafetyState = "pending" | "add_to_plan" | "not_required" | "unsure";
export type AdaptiveState = "not_started" | "answered" | "declined" | "unsure";

export type ReconciliationStatus =
  | "owned_by_planuf"
  | "supplied_by_contributor"
  | "hire_required"
  | "purchase_required"
  | "company_investment_request"
  | "production_budget_required"
  | "not_approved"
  | "alternative_supplied";

export interface BudgetLine {
  id: string;
  source: string;
  name: string;
  label: string;
  category: string;
  quantity: number;
  unitCost: number;
  fullValue: number;
  isEquipment: boolean;
  reconciliationStatus: ReconciliationStatus;
}

export interface BudgetTotals {
  fullProductionRequirementValue: number;
  planufSuppliedValue: number;
  companyInvestmentRequest: number;
  productionBudgetRequest: number;
  contingency: number;
  finalRequestedBudget: number;
}

export interface BudgetPlan {
  id: string;
  ideaId?: string;
  title: string;
  status: ProductionStatus;
  answers: AnswerMap;
  adaptiveAnswers: Record<string, AnswerMap>;
  adaptiveStates: Record<string, AdaptiveState>;
  safetyReview: Record<string, SafetyState>;
  equipmentReconciliation: Record<string, ReconciliationStatus>;
  budgetLines: BudgetLine[];
  roleChecksComplete: boolean;
  equipmentReviewComplete: boolean;
  skippedReviewComplete: boolean;
  contingencyIncluded: boolean;
  lockedSnapshot?: {
    lockedAt: string;
    totals: BudgetTotals;
    lines: BudgetLine[];
  };
  createdAt: string;
  updatedAt: string;
}

export interface EditorProfile {
  id: string;
  profileId?: string;
  name: string;
  role: string;
  speed: number;
  note: string;
  availability: string;
  transferMethod: string;
  defaultReviewDays: number;
  perEpisodeRate?: number;
  dayRate?: number;
}

export interface ScheduleDefaults {
  marketingLeadTimeDays: number;
  mediaOrganisationDays: number;
  postageTransferDays: number;
  combinedMediaTransferDays: number;
  defaultContingencyDays: number;
  unknownDataBehaviour: string;
  defaultEditingEpisodesPerDay: number;
  defaultReviewDays: number;
  perEpisodeRate?: number;
  dayRate?: number;
}

export interface CalculatedSchedule {
  finalDeliveryDeadline?: string;
  editCompletionDeadline?: string;
  editStartDate?: string;
  mediaReadyForEditorDate?: string;
  mediaTransferStartDate?: string;
  filmingCompletionDeadline?: string;
  filmingStartDeadline?: string;
  warnings: string[];
}

export interface ScheduleItem {
  id: string;
  linkedIdeaId?: string;
  linkedBudgetId?: string;
  title: string;
  releaseDate?: string;
  releaseChannel?: string;
  episodeCount?: number;
  releaseCadence?: string;
  releaseIntervalDays?: number;
  runtimeMinutes?: number;
  scheduleColor?: string;
  editorId?: string;
  filmingDays?: number;
  editingDaysCalculated?: number;
  marketingLeadTimeDays?: number;
  mediaTransferDays?: number;
  contingencyDays?: number;
  calculatedDates: CalculatedSchedule;
  unknownDataWarnings: string[];
  notes: string;
}


export interface MarketingContentPiece {
  id: string;
  pieceNumber: number;
  title?: string;
  description: string;
  attachments?: IdeaImageAttachment[];
  updatedAt?: string;
}

export interface MarketingPlan {
  id: string;
  title: string;
  description: string;
  platforms: SocialPlatform[];
  needsBudget: boolean;
  linkedBudgetId?: string;
  linkedProductionIdeaId?: string;
  startDate?: string;
  runDays: number;
  frequency: SocialFrequency;
  postsPerDay: number;
  scheduleColor: string;
  status: "Draft" | "Ready to schedule" | "Scheduled" | "Archived";
  contentPieces?: MarketingContentPiece[];
  notes: string;
  createdAt: string;
  updatedAt: string;
}

export type SocialBudgetStatus = "draft" | "in_review" | "approved" | "archived";

export interface SocialBudget {
  id: string;
  marketingPlanId?: string;
  linkedProductionIdeaId?: string;
  title: string;
  status: SocialBudgetStatus;
  platforms: SocialPlatform[];
  plannedPostCount: number;
  paidAdSpend: number;
  assetCreationCost: number;
  copywritingCost: number;
  schedulingCost: number;
  totalBudget: number;
  notes: string;
  createdAt: string;
  updatedAt: string;
}

export type RateCostBasis = "Per day" | "Total hire" | "Purchase";

export interface AdminRateMetadata {
  label: string;
  category: string;
  costBasis: RateCostBasis;
}

export interface Supplier {
  id: string;
  name: string;
  type: string;
  contact: string;
  notes: string;
}

export interface EquipmentItem {
  id: string;
  name: string;
  category: string;
  purchaseCost: number;
  hireCost: number;
  status: ReconciliationStatus;
}

export interface AppState {
  profiles: StaffProfile[];
  users: User[];
  currentUserId: string;
  ideas: Idea[];
  budgets: BudgetPlan[];
  activeBudgetId?: string;
  threads: ChatThread[];
  messages: Message[];
  scheduleItems: ScheduleItem[];
  marketingPlans: MarketingPlan[];
  socialBudgets: SocialBudget[];
  editorProfiles: EditorProfile[];
  scheduleDefaults: ScheduleDefaults;
  suppliers: Supplier[];
  equipmentCatalogue: EquipmentItem[];
  adminRates: Record<string, number>;
  adminRateMetadata: Record<string, AdminRateMetadata>;
  firebaseSync: {
    enabled: boolean;
    projectId?: string;
    lastSyncAt?: string;
  };
}
