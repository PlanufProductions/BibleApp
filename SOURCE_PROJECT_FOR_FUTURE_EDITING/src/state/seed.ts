import { defaultEquipmentCatalogue } from "../data/equipmentCatalogue";
import { defaultRates } from "../data/defaultRates";
import type { AdminRateMetadata, AppState, BudgetPlan, ChatThread, Idea, MarketingPlan, Message, RateCostBasis, ScheduleItem, StaffProfile } from "../types";

const now = new Date().toISOString();

function getDefaultRateCostBasis(label: string, category: string): RateCostBasis {
  const text = `${label} ${category}`.toLowerCase();
  if (text.includes("purchase") || text.includes("print") || text.includes("backdrop") || text.includes("licence") || text.includes("license")) return "Purchase";
  if (text.includes("hire") || text.includes("rental") || text.includes("location") || text.includes("studio")) return "Total hire";
  return "Per day";
}

const defaultRateMetadata: Record<string, AdminRateMetadata> = Object.fromEntries(
  Object.entries(defaultRates).map(([key, value]) => [
    key,
    {
      label: value.label,
      category: value.category,
      costBasis: getDefaultRateCostBasis(value.label, value.category)
    }
  ])
);


export const seedIdeas: Idea[] = [
  {
    id: "idea-studio-001",
    title: "Studio conversation pilot",
    shortPitch: "A compact studio episode format for fast turnaround.",
    conceptDescription:
      "A recurring studio conversation built around practical production planning and audience questions.",
    productionFormat: "Studio video episode",
    intendedReleaseChannel: "YouTube - free public release",
    marketingStrategy: "Growth strategy",
    ownerId: "user-chip",
    status: "Ready for budget",
    notes: "Useful seed idea for testing budget planning.",
    linkedBudgetId: "budget-demo-001",
    linkedScheduleItemId: "schedule-demo-001",
    createdAt: now,
    updatedAt: now
  },
  {
    id: "idea-doc-001",
    title: "Behind the build mini documentary",
    shortPitch: "A documentary/interview piece about a production coming together.",
    conceptDescription:
      "Interview-led story with archive stills, b-roll, captions and public release needs.",
    productionFormat: "Documentary/interview",
    intendedReleaseChannel: "YouTube - free public release",
    marketingStrategy: "Mixed strategy",
    ownerId: "user-alex",
    status: "In discussion",
    notes: "Needs contributor release review.",
    createdAt: now,
    updatedAt: now
  }
];

export const seedBudget: BudgetPlan = {
  id: "budget-demo-001",
  ideaId: "idea-studio-001",
  title: "Studio conversation pilot",
  status: "draft",
  answers: {
    productionTitle: "Studio conversation pilot",
    productionFormat: "Studio video episode",
    productionSummary: "A studio conversation pilot built for a public YouTube release.",
    episodeCount: 1,
    runtimeMinutes: 25,
    mainReleaseChannel: "YouTube - free public release",
    secondaryReleaseChannels: ["TikTok", "Instagram Reels", "YouTube Shorts"],
    marketingClipStrategy: "Growth strategy - use clips from free YouTube content to drive viewers/subscribers",
    requiredOutputVersions: ["Full master", "YouTube version", "Social clips", "Thumbnail", "Caption file"],
    targetDeliveryDate: "",
    needsScriptOrOutline: "yes",
    hasOnCameraPeople: "yes",
    needsOriginalVisualAssets: "unsure",
    needsMusicVoiceoverSound: "yes",
    needsResearchRightsFactCheck: "unsure",
    involvesFilming: "yes",
    filmingDays: 1,
    cameraSetup: "Single camera",
    audioSetup: "Single microphone",
    lightingSetup: "Basic fixed lighting",
    onCameraPeopleList: "Chip",
    projectLead: "Chip",
    technicalOperators: "Chip",
    externalCrewExpected: "unsure",
    unknownResponsibilities: "yes",
    editingLevel: "Standard edit",
    needsAudioPost: "yes",
    needsColourFinish: "unsure",
    needsGraphicsVfxMotion: "unsure",
    finalDeliverables: ["Full master export", "YouTube upload version", "TikTok clips", "Caption file"]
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

export const seedMessages: Message[] = [
  {
    id: "msg-001",
    threadId: "thread-idea-studio",
    fromUserId: "user-chip",
    toUserId: "user-alex",
    toUserIds: ["user-alex"],
    mentionedUserIds: [],
    body: "Can you check the release plan before we build the detailed budget?",
    createdAt: now,
    linkedEntityType: "idea",
    linkedEntityId: "idea-studio-001",
    status: "sent"
  },
  {
    id: "msg-002",
    threadId: "thread-idea-studio",
    fromUserId: "user-alex",
    toUserId: "user-chip",
    toUserIds: ["user-chip"],
    mentionedUserIds: [],
    body: "Yes. I also want captions and thumbnail work included from the start.",
    createdAt: now,
    linkedEntityType: "idea",
    linkedEntityId: "idea-studio-001",
    status: "read",
    readAt: now
  }
];

export const seedThreads: ChatThread[] = [
  {
    id: "thread-idea-studio",
    title: "Studio conversation pilot",
    participantUserIds: ["user-chip", "user-alex"],
    createdByUserId: "user-chip",
    createdAt: now,
    updatedAt: now,
    linkedEntityType: "idea",
    linkedEntityId: "idea-studio-001"
  }
];

export const seedSchedule: ScheduleItem[] = [
  {
    id: "schedule-demo-001",
    linkedIdeaId: "idea-studio-001",
    linkedBudgetId: "budget-demo-001",
    title: "Studio conversation pilot",
    releaseDate: new Date(Date.now() + 1000 * 60 * 60 * 24 * 60).toISOString().slice(0, 10),
    releaseChannel: "YouTube",
    episodeCount: 1,
    releaseCadence: "One-off / special",
    releaseIntervalDays: 0,
    runtimeMinutes: 25,
    editorId: "editor-ollie",
    filmingDays: 1,
    calculatedDates: { warnings: [] },
    unknownDataWarnings: [],
    notes: "Seed release item using Ollie profile.",
    scheduleColor: "#EE6352"
  }
];


export const seedMarketingPlans: MarketingPlan[] = [
  {
    id: "marketing-demo-001",
    title: "Studio pilot launch clips",
    description: "Short social clips to support the studio conversation pilot launch.",
    platforms: ["Instagram", "TikTok", "YouTube Shorts"],
    needsBudget: false,
    linkedProductionIdeaId: "idea-studio-001",
    startDate: new Date(Date.now() + 1000 * 60 * 60 * 24 * 40).toISOString().slice(0, 10),
    runDays: 14,
    frequency: "Every other day",
    postsPerDay: 1,
    scheduleColor: "#59CD90",
    status: "Scheduled",
    notes: "Demo marketing overlay item." ,
    createdAt: now,
    updatedAt: now
  }
];

export const seedProfiles: StaffProfile[] = [
  {
    id: "profile-chip",
    displayName: "Chip",
    nickname: "Chip",
    preferredName: "Chip",
    legalFirstName: "Chip",
    legalMiddleNames: "",
    legalLastName: "",
    pronouns: "",
    pronounsOther: "",
    profileType: "staff",
    roleTitle: "Admin",
    email: "chip@planuf.local",
    phone: "",
    address: "",
    dateOfBirth: "",
    dayRate: 0,
    allergies: "",
    dietaryRequirements: "",
    medicalDetails: "",
    emergencyContactName: "",
    emergencyContactPhone: "",
    emergencyContactRelationship: "",
    notes: "Internal admin profile.",
    canHaveLogin: true,
    linkedUserId: "user-chip",
    active: true,
    createdAt: now,
    updatedAt: now
  },
  {
    id: "profile-alex",
    displayName: "Alex",
    nickname: "Alex",
    preferredName: "Alex",
    legalFirstName: "Alex",
    legalMiddleNames: "",
    legalLastName: "",
    pronouns: "",
    pronounsOther: "",
    profileType: "staff",
    roleTitle: "Admin",
    email: "alex@planuf.local",
    phone: "",
    address: "",
    dateOfBirth: "",
    dayRate: 0,
    allergies: "",
    dietaryRequirements: "",
    medicalDetails: "",
    emergencyContactName: "",
    emergencyContactPhone: "",
    emergencyContactRelationship: "",
    notes: "Internal admin profile.",
    canHaveLogin: true,
    linkedUserId: "user-alex",
    active: true,
    createdAt: now,
    updatedAt: now
  },
  {
    id: "profile-ollie",
    displayName: "Ollie",
    nickname: "Ollie",
    preferredName: "Ollie",
    legalFirstName: "Ollie",
    legalMiddleNames: "",
    legalLastName: "",
    pronouns: "",
    pronounsOther: "",
    profileType: "editor",
    roleTitle: "Editor",
    email: "",
    phone: "",
    address: "",
    dateOfBirth: "",
    dayRate: 0,
    allergies: "",
    dietaryRequirements: "",
    medicalDetails: "",
    emergencyContactName: "",
    emergencyContactPhone: "",
    emergencyContactRelationship: "",
    notes: "Editor profile used by production scheduling. Login can be created later if needed.",
    canHaveLogin: true,
    active: true,
    createdAt: now,
    updatedAt: now
  },
  {
    id: "profile-nick",
    displayName: "Nick",
    nickname: "Nick",
    preferredName: "Nick",
    legalFirstName: "Nick",
    legalMiddleNames: "",
    legalLastName: "",
    pronouns: "",
    pronounsOther: "",
    profileType: "crew",
    roleTitle: "Contractor",
    email: "",
    phone: "",
    address: "",
    dateOfBirth: "",
    dayRate: 0,
    allergies: "",
    dietaryRequirements: "",
    medicalDetails: "",
    emergencyContactName: "",
    emergencyContactPhone: "",
    emergencyContactRelationship: "",
    notes: "Planning profile without a login.",
    canHaveLogin: true,
    active: true,
    createdAt: now,
    updatedAt: now
  },
  {
    id: "profile-hayden",
    displayName: "Hayden",
    nickname: "Hayden",
    preferredName: "Hayden",
    legalFirstName: "Hayden",
    legalMiddleNames: "",
    legalLastName: "",
    pronouns: "",
    pronounsOther: "",
    profileType: "crew",
    roleTitle: "Contractor",
    email: "",
    phone: "",
    address: "",
    dateOfBirth: "",
    dayRate: 0,
    allergies: "",
    dietaryRequirements: "",
    medicalDetails: "",
    emergencyContactName: "",
    emergencyContactPhone: "",
    emergencyContactRelationship: "",
    notes: "Planning profile without a login.",
    canHaveLogin: true,
    active: true,
    createdAt: now,
    updatedAt: now
  }
];

export const seedState: AppState = {
  profiles: seedProfiles,
  users: [
    {
      id: "user-chip",
      profileId: "profile-chip",
      username: "chip",
      authEmail: "chip@planuf.org",
      displayName: "Chip",
      role: "Admin",
      active: true,
      loginEnabled: true,
      passwordResetRequired: false,
      passwordUpdatedAt: now
    },
    {
      id: "user-alex",
      profileId: "profile-alex",
      username: "alex",
      authEmail: "alex@planuf.org",
      displayName: "Alex",
      role: "Admin",
      active: true,
      loginEnabled: true,
      passwordResetRequired: false,
      passwordUpdatedAt: now
    }
  ],
  currentUserId: "user-chip",
  ideas: seedIdeas,
  budgets: [seedBudget],
  activeBudgetId: "budget-demo-001",
  threads: seedThreads,
  messages: seedMessages,
  scheduleItems: seedSchedule,
  marketingPlans: seedMarketingPlans,
  socialBudgets: [],
  editorProfiles: [
    {
      id: "editor-ollie",
      profileId: "profile-ollie",
      name: "Ollie",
      role: "Editor",
      speed: 1.5,
      perEpisodeRate: 30,
      note: "User has described Ollie as editing about 1.5 episodes per day at roughly £30 per episode.",
      availability: "unknown",
      transferMethod: "physical drive/postage unless changed",
      defaultReviewDays: 3
    }
  ],
  scheduleDefaults: {
    marketingLeadTimeDays: 30,
    mediaOrganisationDays: 1,
    postageTransferDays: 4,
    combinedMediaTransferDays: 5,
    defaultContingencyDays: 7,
    unknownDataBehaviour: "show Data unknown",
    defaultEditingEpisodesPerDay: 1,
    defaultReviewDays: 3
  },
  suppliers: [
    {
      id: "supplier-demo-001",
      name: "Local kit hire",
      type: "Equipment",
      contact: "demo only",
      notes: "Prototype supplier/contact record."
    }
  ],
  equipmentCatalogue: defaultEquipmentCatalogue,
  adminRates: Object.fromEntries(Object.entries(defaultRates).map(([key, value]) => [key, value.unitCost])),
  adminRateMetadata: defaultRateMetadata,
  firebaseSync: {
    enabled: true,
    projectId: "planufproductions-d1484"
  }
};
