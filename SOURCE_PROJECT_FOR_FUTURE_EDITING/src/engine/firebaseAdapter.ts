import type { AppState, ChatThread, Message, StaffProfile, User } from "../types";

export const firebaseCollections = {
  profiles: "profiles",
  users: "users",
  threads: "threads",
  messages: "messages",
  ideas: "ideas",
  budgets: "budgets",
  scheduleItems: "scheduleItems",
  marketingPlans: "marketingPlans",
  socialBudgets: "socialBudgets",
  ideaAttachments: "ideaAttachments",
  equipmentCatalogue: "equipmentCatalogue",
  adminRates: "adminRates"
} as const;

export interface FirebaseRuntimeConfig {
  projectId: string;
  apiKey: string;
  authDomain: string;
}

export interface PlanufDataAdapter {
  load(): Promise<AppState | null>;
  save(state: AppState): Promise<void>;
  upsertProfile(profile: StaffProfile): Promise<void>;
  upsertUser(user: User): Promise<void>;
  upsertThread(thread: ChatThread): Promise<void>;
  sendMessage(message: Message): Promise<void>;
}

export function createLocalDataAdapter(
  loadLocal: () => AppState,
  saveLocal: (state: AppState) => void
): PlanufDataAdapter {
  return {
    async load() {
      return loadLocal();
    },
    async save(state) {
      saveLocal(state);
    },
    async upsertProfile(profile) {
      const state = loadLocal();
      saveLocal({
        ...state,
        profiles: state.profiles.some((item) => item.id === profile.id)
          ? state.profiles.map((item) => (item.id === profile.id ? profile : item))
          : [...state.profiles, profile]
      });
    },
    async upsertUser(user) {
      const state = loadLocal();
      saveLocal({
        ...state,
        users: state.users.some((item) => item.id === user.id)
          ? state.users.map((item) => (item.id === user.id ? user : item))
          : [...state.users, user]
      });
    },
    async upsertThread(thread) {
      const state = loadLocal();
      saveLocal({
        ...state,
        threads: state.threads.some((item) => item.id === thread.id)
          ? state.threads.map((item) => (item.id === thread.id ? thread : item))
          : [...state.threads, thread]
      });
    },
    async sendMessage(message) {
      const state = loadLocal();
      saveLocal({ ...state, messages: [...state.messages, message] });
    }
  };
}

export function createFirebaseAdapter(_config: FirebaseRuntimeConfig): PlanufDataAdapter {
  return {
    async load() {
      throw new Error("Firebase SDK is not installed yet. The collection map and adapter contract are ready.");
    },
    async save() {
      throw new Error("Firebase SDK is not installed yet. Wire this method to Firestore batched writes.");
    },
    async upsertProfile() {
      throw new Error("Wire to Firestore collection: profiles.");
    },
    async upsertUser() {
      throw new Error("Wire to Firebase Auth plus Firestore collection: users.");
    },
    async upsertThread() {
      throw new Error("Wire to Firestore collection: threads.");
    },
    async sendMessage() {
      throw new Error("Wire to Firestore collection: messages and listener notifications.");
    }
  };
}
