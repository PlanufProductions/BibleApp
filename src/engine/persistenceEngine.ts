import type { AppState, ChatThread, Message, ReconciliationStatus } from "../types";

export const storageKey = "planuf-productions-app:v1";
const equipmentOwnershipStatuses = new Set<ReconciliationStatus>([
  "owned_by_planuf",
  "supplied_by_contributor",
  "hire_required"
]);

function migrateProfile(profile: AppState["profiles"][number]): AppState["profiles"][number] {
  const nameParts = profile.displayName.split(/\s+/).filter(Boolean);
  return {
    ...profile,
    nickname: profile.nickname ?? profile.displayName ?? "",
    preferredName: profile.preferredName ?? profile.displayName ?? "",
    legalFirstName: profile.legalFirstName ?? nameParts[0] ?? "",
    legalMiddleNames: profile.legalMiddleNames ?? "",
    legalLastName: profile.legalLastName ?? (nameParts.length > 1 ? nameParts.slice(1).join(" ") : ""),
    pronouns: profile.pronouns ?? "",
    pronounsOther: profile.pronounsOther ?? "",
    email: profile.email ?? "",
    phone: profile.phone ?? "",
    address: profile.address ?? "",
    dateOfBirth: profile.dateOfBirth ?? "",
    dayRate: profile.dayRate ?? 0,
    allergies: profile.allergies ?? "",
    dietaryRequirements: profile.dietaryRequirements ?? "",
    medicalDetails: profile.medicalDetails ?? "",
    emergencyContactName: profile.emergencyContactName ?? "",
    emergencyContactPhone: profile.emergencyContactPhone ?? "",
    emergencyContactRelationship: profile.emergencyContactRelationship ?? ""
  };
}

function migrateScheduleItem(item: AppState["scheduleItems"][number]): AppState["scheduleItems"][number] {
  const episodeCount = Number(item.episodeCount ?? 1);
  return {
    ...item,
    releaseCadence:
      item.releaseCadence ?? (Number.isFinite(episodeCount) && episodeCount > 1 ? "Weekly release" : "One-off / special"),
    releaseIntervalDays:
      item.releaseIntervalDays ?? (Number.isFinite(episodeCount) && episodeCount > 1 ? 7 : 0),
    scheduleColor: item.scheduleColor ?? "#7c3aed"
  };
}

function migrateMarketingPlan(item: AppState["marketingPlans"][number]): AppState["marketingPlans"][number] {
  return {
    ...item,
    platforms: item.platforms?.length ? item.platforms : ["Instagram"],
    runDays: Math.max(1, Number(item.runDays ?? 14) || 14),
    frequency: item.frequency ?? "Every other day",
    postsPerDay: Math.max(1, Number(item.postsPerDay ?? 1) || 1),
    scheduleColor: item.scheduleColor ?? "#14b8a6",
    status: item.status ?? (item.startDate ? "Scheduled" : "Ready to schedule"),
    notes: item.notes ?? ""
  };
}

function migrateEquipmentItem(item: AppState["equipmentCatalogue"][number]): AppState["equipmentCatalogue"][number] {
  return {
    ...item,
    status: equipmentOwnershipStatuses.has(item.status) ? item.status : "hire_required"
  };
}

function getMessageTargets(message: Message): string[] {
  return Array.from(new Set([message.toUserId, ...(message.toUserIds ?? [])].filter(Boolean)));
}

function resolveThreadTitle(
  linkedEntityType: ChatThread["linkedEntityType"],
  linkedEntityId: string | undefined,
  parsed: Partial<AppState>,
  seed: AppState,
  fallback: string
): string {
  if (linkedEntityType === "idea") {
    return (
      (parsed.ideas ?? seed.ideas).find((idea) => idea.id === linkedEntityId)?.title ??
      fallback
    );
  }
  if (linkedEntityType === "budget") {
    return (
      (parsed.budgets ?? seed.budgets).find((budget) => budget.id === linkedEntityId)?.title ??
      fallback
    );
  }
  if (linkedEntityType === "schedule") {
    return (
      (parsed.scheduleItems ?? seed.scheduleItems).find((schedule) => schedule.id === linkedEntityId)?.title ??
      fallback
    );
  }
  if (linkedEntityType === "marketing") {
    return (
      (parsed.marketingPlans ?? seed.marketingPlans).find((plan) => plan.id === linkedEntityId)?.title ??
      fallback
    );
  }
  return fallback;
}

function synthesizeThreads(parsed: Partial<AppState>, seed: AppState, messages: Message[]): ChatThread[] {
  if (!messages.length) return seed.threads;
  const threads = new Map<string, Message[]>();
  messages.forEach((message) => {
    const existing = threads.get(message.threadId) ?? [];
    existing.push(message);
    threads.set(message.threadId, existing);
  });

  return Array.from(threads.entries()).map(([threadId, threadMessages]) => {
    const sortedMessages = [...threadMessages].sort((a, b) => a.createdAt.localeCompare(b.createdAt));
    const firstMessage = sortedMessages[0];
    const lastMessage = sortedMessages[sortedMessages.length - 1];
    const linkedMessage =
      sortedMessages.find((message) => message.linkedEntityType !== "none") ?? firstMessage;
    const participantUserIds = Array.from(
      new Set(
        sortedMessages.flatMap((message) => [
          message.fromUserId,
          ...getMessageTargets(message)
        ])
      )
    );
    const fallbackTitle = threadId.replace(/^thread-/, "").replaceAll("-", " ");

    return {
      id: threadId,
      title: resolveThreadTitle(
        linkedMessage.linkedEntityType,
        linkedMessage.linkedEntityId,
        parsed,
        seed,
        fallbackTitle
      ),
      participantUserIds,
      createdByUserId: firstMessage.fromUserId,
      createdAt: firstMessage.createdAt,
      updatedAt: lastMessage.createdAt,
      linkedEntityType: linkedMessage.linkedEntityType,
      linkedEntityId: linkedMessage.linkedEntityId
    };
  });
}

export function loadStateFromStorage(seed: AppState): AppState {
  try {
    const raw = window.localStorage.getItem(storageKey);
    if (!raw) return seed;
    const parsed = JSON.parse(raw) as Partial<AppState>;
    const migratedUsers = (parsed.users ?? seed.users).map((user) => ({
      ...user,
      profileId:
        user.profileId ??
        seed.profiles.find((profile) => profile.linkedUserId === user.id)?.id ??
        `profile-${user.username}`,
      loginEnabled: user.loginEnabled ?? true,
      passwordResetRequired: user.passwordResetRequired ?? false
    }));
    const migratedMessages = (parsed.messages ?? seed.messages).map((message) => ({
      ...message,
      toUserIds: message.toUserIds ?? getMessageTargets(message),
      mentionedUserIds: message.mentionedUserIds ?? []
    }));
    return {
      ...seed,
      ...parsed,
      profiles: (parsed.profiles ?? seed.profiles).map(migrateProfile),
      equipmentCatalogue: (parsed.equipmentCatalogue ?? seed.equipmentCatalogue).map(migrateEquipmentItem),
      scheduleItems: (parsed.scheduleItems ?? seed.scheduleItems).map(migrateScheduleItem),
      marketingPlans: (parsed.marketingPlans ?? seed.marketingPlans).map(migrateMarketingPlan),
      socialBudgets: parsed.socialBudgets ?? seed.socialBudgets,
      users: migratedUsers,
      threads: parsed.threads ?? synthesizeThreads(parsed, seed, migratedMessages),
      messages: migratedMessages,
      scheduleDefaults: {
        ...seed.scheduleDefaults,
        ...parsed.scheduleDefaults
      },
      adminRates: {
        ...seed.adminRates,
        ...parsed.adminRates
      },
      adminRateMetadata: {
        ...seed.adminRateMetadata,
        ...parsed.adminRateMetadata
      },
      firebaseSync: {
        ...seed.firebaseSync,
        ...parsed.firebaseSync
      }
    };
  } catch {
    return seed;
  }
}

export function saveStateToStorage(state: AppState): void {
  window.localStorage.setItem(storageKey, JSON.stringify(state));
}
