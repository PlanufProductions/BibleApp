import type {
  AppState,
  BudgetPlan,
  ChatThread,
  EquipmentItem,
  Idea,
  MarketingPlan,
  Message,
  ScheduleItem,
  SocialBudget,
  StaffProfile,
  Supplier,
  User
} from "../types";

const firebaseAppUrl = "https://www.gstatic.com/firebasejs/10.12.5/firebase-app.js";
const firebaseAuthUrl = "https://www.gstatic.com/firebasejs/10.12.5/firebase-auth.js";
const firebaseFirestoreUrl = "https://www.gstatic.com/firebasejs/10.12.5/firebase-firestore.js";
const firebaseStorageUrl = "https://www.gstatic.com/firebasejs/10.12.5/firebase-storage.js";

export const firebaseConfig = {
  apiKey: "AIzaSyD2BphkPc8Ho_7QPmOxtnRWVcMSfqLJf7o",
  authDomain: "planufproductions-d1484.firebaseapp.com",
  projectId: "planufproductions-d1484",
  storageBucket: "planufproductions-d1484.firebasestorage.app",
  messagingSenderId: "1064640847372",
  appId: "1:1064640847372:web:291b833757f82b7f9e5829",
  measurementId: "G-CV076XFFKE"
} as const;

export const planufAuthEmailDomain = "planuf.org";

export const planufCollections = {
  users: "users",
  usersByUid: "usersByUid",
  profiles: "profiles",
  ideas: "ideas",
  productionBudgets: "productionBudgets",
  socialBudgets: "socialBudgets",
  marketingPlans: "marketingPlans",
  scheduleItems: "scheduleItems",
  messages: "messages",
  messageThreads: "messageThreads",
  equipment: "equipment",
  rateCards: "rateCards",
  suppliers: "suppliers",
  adminSettings: "adminSettings"
} as const;

type FirebaseModule = Record<string, any>;

export interface PlanufAuthUser {
  uid: string;
  email: string | null;
}

interface FirebaseRuntime {
  app: any;
  auth: any;
  db: any;
  storage: any;
  appModule: FirebaseModule;
  authModule: FirebaseModule;
  firestoreModule: FirebaseModule;
  storageModule: FirebaseModule;
}

let runtimePromise: Promise<FirebaseRuntime> | null = null;

async function loadFirebaseRuntime(): Promise<FirebaseRuntime> {
  if (runtimePromise) return runtimePromise;

  runtimePromise = (async () => {
    const [appModule, authModule, firestoreModule, storageModule] = await Promise.all([
      import(/* @vite-ignore */ firebaseAppUrl),
      import(/* @vite-ignore */ firebaseAuthUrl),
      import(/* @vite-ignore */ firebaseFirestoreUrl),
      import(/* @vite-ignore */ firebaseStorageUrl)
    ]);

    const existingApps = appModule.getApps();
    const app = existingApps.length ? existingApps[0] : appModule.initializeApp(firebaseConfig);
    const auth = authModule.getAuth(app);
    if (authModule.setPersistence && authModule.browserLocalPersistence) {
      await authModule.setPersistence(auth, authModule.browserLocalPersistence);
    }
    const db = firestoreModule.getFirestore(app);
    const storage = storageModule.getStorage(app);

    return { app, auth, db, storage, appModule, authModule, firestoreModule, storageModule };
  })();

  return runtimePromise;
}

export function normalisePlanufUsername(username: string): string {
  const cleaned = username
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9._-]+/g, ".")
    .replace(/[.]{2,}/g, ".")
    .replace(/^[._-]+|[._-]+$/g, "");
  if (!cleaned) throw new Error("Enter a valid username.");
  return cleaned;
}

export function buildPlanufAuthEmail(username: string): string {
  return `${normalisePlanufUsername(username)}@${planufAuthEmailDomain}`;
}

function toAuthUser(user: any): PlanufAuthUser | null {
  return user?.uid ? { uid: user.uid, email: user.email ?? null } : null;
}

async function requireSignedIn(runtime: FirebaseRuntime): Promise<PlanufAuthUser> {
  const currentUser = toAuthUser(runtime.auth.currentUser);
  if (!currentUser) throw new Error("You need to log in before Firebase data can be loaded or saved.");
  return currentUser;
}

export async function getCurrentPlanufAuthUser(): Promise<PlanufAuthUser | null> {
  const runtime = await loadFirebaseRuntime();
  return toAuthUser(runtime.auth.currentUser);
}

export async function onPlanufAuthStateChanged(callback: (user: PlanufAuthUser | null) => void): Promise<() => void> {
  const runtime = await loadFirebaseRuntime();
  return runtime.authModule.onAuthStateChanged(runtime.auth, (user: any) => callback(toAuthUser(user)));
}

export async function signInWithPlanufUsername(username: string, password: string): Promise<PlanufAuthUser> {
  const runtime = await loadFirebaseRuntime();
  const email = buildPlanufAuthEmail(username);
  if (runtime.authModule.setPersistence && runtime.authModule.browserLocalPersistence) {
    await runtime.authModule.setPersistence(runtime.auth, runtime.authModule.browserLocalPersistence);
  }
  const credential = await runtime.authModule.signInWithEmailAndPassword(runtime.auth, email, password);
  return { uid: credential.user.uid, email: credential.user.email ?? email };
}

export async function signOutOfPlanufFirebase(): Promise<void> {
  const runtime = await loadFirebaseRuntime();
  await runtime.authModule.signOut(runtime.auth);
}

export async function updatePlanufPassword(password: string): Promise<void> {
  if (password.length < 6) throw new Error("Firebase passwords must be at least 6 characters.");
  const runtime = await loadFirebaseRuntime();
  await requireSignedIn(runtime);
  await runtime.authModule.updatePassword(runtime.auth.currentUser, password);
}

export async function createPlanufAuthUser(
  username: string,
  temporaryPassword: string
): Promise<{ uid: string; email: string; username: string }> {
  if (temporaryPassword.length < 6) throw new Error("Firebase temporary passwords must be at least 6 characters.");
  const runtime = await loadFirebaseRuntime();
  const normalizedUsername = normalisePlanufUsername(username);
  const email = buildPlanufAuthEmail(normalizedUsername);
  const secondaryAppName = `planuf-user-create-${Date.now()}-${Math.random().toString(36).slice(2)}`;
  const secondaryApp = runtime.appModule.initializeApp(firebaseConfig, secondaryAppName);
  const secondaryAuth = runtime.authModule.getAuth(secondaryApp);

  try {
    if (runtime.authModule.setPersistence && runtime.authModule.inMemoryPersistence) {
      await runtime.authModule.setPersistence(secondaryAuth, runtime.authModule.inMemoryPersistence);
    }
    const credential = await runtime.authModule.createUserWithEmailAndPassword(secondaryAuth, email, temporaryPassword);
    await runtime.authModule.signOut(secondaryAuth).catch(() => undefined);
    return { uid: credential.user.uid, email, username: normalizedUsername };
  } finally {
    await runtime.appModule.deleteApp(secondaryApp).catch(() => undefined);
  }
}

function stripUndefined<T>(value: T): T {
  if (Array.isArray(value)) {
    return value.map((item) => stripUndefined(item)) as T;
  }
  if (value && typeof value === "object") {
    return Object.fromEntries(
      Object.entries(value as Record<string, unknown>)
        .filter(([, item]) => item !== undefined)
        .map(([key, item]) => [key, stripUndefined(item)])
    ) as T;
  }
  return value;
}

function nowIso(): string {
  return new Date().toISOString();
}

async function readCollection<T extends { id: string }>(runtime: FirebaseRuntime, collectionName: string): Promise<T[]> {
  const { collection, getDocs } = runtime.firestoreModule;
  const snapshot = await getDocs(collection(runtime.db, collectionName));
  return snapshot.docs.map((documentSnapshot: any) => ({
    id: documentSnapshot.id,
    ...documentSnapshot.data()
  })) as T[];
}

async function readSingleDocument<T>(runtime: FirebaseRuntime, collectionName: string, documentId: string): Promise<T | null> {
  const { doc, getDoc } = runtime.firestoreModule;
  const snapshot = await getDoc(doc(runtime.db, collectionName, documentId));
  return snapshot.exists() ? (snapshot.data() as T) : null;
}

async function writeCollection<T extends { id: string }>(
  runtime: FirebaseRuntime,
  collectionName: string,
  items: T[]
): Promise<void> {
  const { collection, deleteDoc, doc, getDocs, serverTimestamp, writeBatch } = runtime.firestoreModule;
  const existingSnapshot = await getDocs(collection(runtime.db, collectionName));
  const nextIds = new Set(items.map((item) => item.id));
  const operations: Array<(batch: any) => void> = [];

  items.forEach((item) => {
    operations.push((batch) => {
      batch.set(
        doc(runtime.db, collectionName, item.id),
        { ...stripUndefined(item), syncedAt: serverTimestamp() },
        { merge: true }
      );
    });
  });

  existingSnapshot.docs.forEach((documentSnapshot: any) => {
    if (!nextIds.has(documentSnapshot.id)) {
      operations.push((batch) => batch.delete(documentSnapshot.ref));
    }
  });

  for (let index = 0; index < operations.length; index += 450) {
    const batch = writeBatch(runtime.db);
    operations.slice(index, index + 450).forEach((operation) => operation(batch));
    await batch.commit();
  }

  if (operations.length === 0 && existingSnapshot.empty === false && items.length === 0) {
    await Promise.all(existingSnapshot.docs.map((documentSnapshot: any) => deleteDoc(documentSnapshot.ref)));
  }
}

function buildRateCards(state: AppState): Array<{ id: string; amount: number; metadata?: unknown; updatedAt: string }> {
  return Object.entries(state.adminRates).map(([id, amount]) => ({
    id,
    amount,
    metadata: state.adminRateMetadata[id],
    updatedAt: nowIso()
  }));
}

function buildUsersByUid(state: AppState): Array<User & { id: string; userId: string }> {
  return state.users
    .filter((user) => Boolean(user.firebaseAuthUid))
    .map((user) => ({
      ...user,
      id: user.firebaseAuthUid as string,
      userId: user.id
    }));
}

function matchCurrentUser(users: User[], authUser: PlanufAuthUser, fallbackId: string): string {
  const email = authUser.email?.toLowerCase() ?? "";
  const usernameFromEmail = email.includes("@") ? email.split("@")[0] : "";
  const matchedUser =
    users.find((user) => user.firebaseAuthUid === authUser.uid) ??
    users.find((user) => user.authEmail?.toLowerCase() === email) ??
    users.find((user) => user.username.toLowerCase() === usernameFromEmail) ??
    users.find((user) => user.id === fallbackId) ??
    users[0];
  return matchedUser?.id ?? fallbackId;
}

function patchCurrentUserAuth(users: User[], authUser: PlanufAuthUser): User[] {
  const email = authUser.email?.toLowerCase() ?? "";
  if (!email) return users;
  const usernameFromEmail = email.includes("@") ? email.split("@")[0] : "";
  return users.map((user) => {
    const isCurrent =
      user.firebaseAuthUid === authUser.uid ||
      user.authEmail?.toLowerCase() === email ||
      user.username.toLowerCase() === usernameFromEmail;
    return isCurrent
      ? {
          ...user,
          firebaseAuthUid: authUser.uid,
          authEmail: user.authEmail ?? email
        }
      : user;
  });
}

function mergeRemoteState(seed: AppState, local: AppState, remote: Partial<AppState>, authUser: PlanufAuthUser): AppState {
  const mergedUsers = patchCurrentUserAuth(remote.users?.length ? remote.users : local.users, authUser);
  const currentUserId = matchCurrentUser(mergedUsers, authUser, local.currentUserId);

  return {
    ...seed,
    ...local,
    ...remote,
    currentUserId,
    profiles: remote.profiles?.length ? remote.profiles : local.profiles,
    users: mergedUsers,
    ideas: remote.ideas?.length ? remote.ideas : local.ideas,
    budgets: remote.budgets?.length ? remote.budgets : local.budgets,
    socialBudgets: remote.socialBudgets?.length ? remote.socialBudgets : local.socialBudgets,
    marketingPlans: remote.marketingPlans?.length ? remote.marketingPlans : local.marketingPlans,
    scheduleItems: remote.scheduleItems?.length ? remote.scheduleItems : local.scheduleItems,
    threads: remote.threads?.length ? remote.threads : local.threads,
    messages: remote.messages?.length ? remote.messages : local.messages,
    suppliers: remote.suppliers?.length ? remote.suppliers : local.suppliers,
    equipmentCatalogue: remote.equipmentCatalogue?.length ? remote.equipmentCatalogue : local.equipmentCatalogue,
    adminRates: Object.keys(remote.adminRates ?? {}).length ? remote.adminRates! : local.adminRates,
    adminRateMetadata: Object.keys(remote.adminRateMetadata ?? {}).length ? remote.adminRateMetadata! : local.adminRateMetadata,
    scheduleDefaults: {
      ...seed.scheduleDefaults,
      ...local.scheduleDefaults,
      ...remote.scheduleDefaults
    },
    firebaseSync: {
      enabled: true,
      projectId: firebaseConfig.projectId,
      lastSyncAt: nowIso()
    }
  };
}

export async function loadStateFromFirebase(seed: AppState, local: AppState): Promise<AppState> {
  const runtime = await loadFirebaseRuntime();
  const authUser = await requireSignedIn(runtime);

  const [
    profiles,
    users,
    ideas,
    productionBudgets,
    socialBudgets,
    marketingPlans,
    scheduleItems,
    messageThreads,
    messages,
    equipment,
    suppliers,
    rateCards,
    adminSettings
  ] = await Promise.all([
    readCollection<StaffProfile>(runtime, planufCollections.profiles),
    readCollection<User>(runtime, planufCollections.users),
    readCollection<Idea>(runtime, planufCollections.ideas),
    readCollection<BudgetPlan>(runtime, planufCollections.productionBudgets),
    readCollection<SocialBudget>(runtime, planufCollections.socialBudgets),
    readCollection<MarketingPlan>(runtime, planufCollections.marketingPlans),
    readCollection<ScheduleItem>(runtime, planufCollections.scheduleItems),
    readCollection<ChatThread>(runtime, planufCollections.messageThreads),
    readCollection<Message>(runtime, planufCollections.messages),
    readCollection<EquipmentItem>(runtime, planufCollections.equipment),
    readCollection<Supplier>(runtime, planufCollections.suppliers),
    readCollection<{ id: string; amount: number; metadata?: unknown }>(runtime, planufCollections.rateCards),
    readSingleDocument<Partial<AppState>>(runtime, planufCollections.adminSettings, "main")
  ]);

  const adminRates = Object.fromEntries(rateCards.map((rate) => [rate.id, rate.amount]));
  const adminRateMetadata = Object.fromEntries(rateCards.map((rate) => [rate.id, rate.metadata]).filter(([, metadata]) => Boolean(metadata)));

  return mergeRemoteState(seed, local, {
    ...(adminSettings ?? {}),
    profiles,
    users,
    ideas,
    budgets: productionBudgets,
    socialBudgets,
    marketingPlans,
    scheduleItems,
    threads: messageThreads,
    messages,
    equipmentCatalogue: equipment,
    suppliers,
    adminRates,
    adminRateMetadata
  }, authUser);
}

export async function saveStateToFirebase(state: AppState): Promise<void> {
  const runtime = await loadFirebaseRuntime();
  await requireSignedIn(runtime);
  const { doc, serverTimestamp, setDoc } = runtime.firestoreModule;

  await Promise.all([
    writeCollection(runtime, planufCollections.profiles, state.profiles),
    writeCollection(runtime, planufCollections.users, state.users),
    writeCollection(runtime, planufCollections.usersByUid, buildUsersByUid(state)),
    writeCollection(runtime, planufCollections.ideas, state.ideas),
    writeCollection(runtime, planufCollections.productionBudgets, state.budgets),
    writeCollection(runtime, planufCollections.socialBudgets, state.socialBudgets),
    writeCollection(runtime, planufCollections.marketingPlans, state.marketingPlans),
    writeCollection(runtime, planufCollections.scheduleItems, state.scheduleItems),
    writeCollection(runtime, planufCollections.messageThreads, state.threads),
    writeCollection(runtime, planufCollections.messages, state.messages),
    writeCollection(runtime, planufCollections.equipment, state.equipmentCatalogue),
    writeCollection(runtime, planufCollections.suppliers, state.suppliers),
    writeCollection(runtime, planufCollections.rateCards, buildRateCards(state))
  ]);

  await setDoc(
    doc(runtime.db, planufCollections.adminSettings, "main"),
    {
      ...stripUndefined({
        id: "main",
        currentUserId: state.currentUserId,
        activeBudgetId: state.activeBudgetId,
        editorProfiles: state.editorProfiles,
        scheduleDefaults: state.scheduleDefaults,
        firebaseSync: {
          enabled: true,
          projectId: firebaseConfig.projectId,
          lastSyncAt: nowIso()
        }
      }),
      syncedAt: serverTimestamp()
    },
    { merge: true }
  );
}

function safeFileName(fileName: string): string {
  const cleaned = fileName
    .toLowerCase()
    .replace(/[^a-z0-9._-]+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
  return cleaned || "upload";
}

export async function uploadMediaToFirebaseStorage(file: File, storagePath: string): Promise<{ storagePath: string; downloadUrl: string }> {
  const runtime = await loadFirebaseRuntime();
  await requireSignedIn(runtime);
  const { getDownloadURL, ref, uploadBytes } = runtime.storageModule;
  const fileRef = ref(runtime.storage, storagePath);
  await uploadBytes(fileRef, file, {
    contentType: file.type || "application/octet-stream",
    customMetadata: {
      originalName: file.name,
      uploadedAt: nowIso()
    }
  });
  const downloadUrl = await getDownloadURL(fileRef);
  return { storagePath, downloadUrl };
}

export async function uploadIdeaMedia(ideaId: string, attachmentId: string, file: File): Promise<{ storagePath: string; downloadUrl: string }> {
  return uploadMediaToFirebaseStorage(file, `ideaMedia/${ideaId}/${attachmentId}-${safeFileName(file.name)}`);
}

export async function uploadMarketingMedia(
  marketingPlanId: string,
  pieceId: string,
  attachmentId: string,
  file: File
): Promise<{ storagePath: string; downloadUrl: string }> {
  return uploadMediaToFirebaseStorage(
    file,
    `marketingMedia/${marketingPlanId}/contentPieces/${pieceId}/${attachmentId}-${safeFileName(file.name)}`
  );
}

export async function uploadProfileMedia(userId: string, attachmentId: string, file: File): Promise<{ storagePath: string; downloadUrl: string }> {
  return uploadMediaToFirebaseStorage(file, `profileMedia/${userId}/${attachmentId}-${safeFileName(file.name)}`);
}
