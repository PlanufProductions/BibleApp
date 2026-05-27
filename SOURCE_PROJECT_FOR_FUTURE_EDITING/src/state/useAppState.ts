import { useEffect, useMemo, useRef, useState } from "react";
import type { AppState } from "../types";
import { loadStateFromStorage, saveStateToStorage } from "../engine/persistenceEngine";
import {
  loadStateFromFirebase,
  onPlanufAuthStateChanged,
  saveStateToFirebase,
  signInWithPlanufUsername,
  signOutOfPlanufFirebase,
  type PlanufAuthUser
} from "../engine/firebaseBackend";
import { seedState } from "./seed";

export type SaveStatus =
  | "Checking login..."
  | "Login required"
  | "Connecting to Firebase..."
  | "Firebase synced"
  | "Saved locally"
  | "Saving..."
  | "Unsaved changes"
  | "Save failed";

export function useAppState() {
  const [state, setState] = useState<AppState>(() => loadStateFromStorage(seedState));
  const [saveStatus, setSaveStatus] = useState<SaveStatus>("Checking login...");
  const [firebaseReady, setFirebaseReady] = useState(false);
  const [authReady, setAuthReady] = useState(false);
  const [authUser, setAuthUser] = useState<PlanufAuthUser | null>(null);
  const hydratedRef = useRef(false);
  const saveCounterRef = useRef(0);

  async function hydrateForUser(nextAuthUser: PlanufAuthUser) {
    const localState = loadStateFromStorage(seedState);
    setSaveStatus("Connecting to Firebase...");
    try {
      const remoteState = await loadStateFromFirebase(seedState, localState);
      hydratedRef.current = true;
      setState(remoteState);
      saveStateToStorage(remoteState);
      setFirebaseReady(true);
      setSaveStatus("Firebase synced");
    } catch (error) {
      console.error("Planuf Firebase connection failed. The app is using local browser storage only.", error);
      hydratedRef.current = true;
      setFirebaseReady(false);
      setSaveStatus(nextAuthUser ? "Saved locally" : "Login required");
    }
  }

  useEffect(() => {
    let unsubscribe: (() => void) | undefined;
    let cancelled = false;

    async function connectAuthListener() {
      try {
        unsubscribe = await onPlanufAuthStateChanged((user) => {
          if (cancelled) return;
          setAuthUser(user);
          setAuthReady(true);
          if (user) {
            void hydrateForUser(user);
          } else {
            hydratedRef.current = false;
            setFirebaseReady(false);
            setSaveStatus("Login required");
          }
        });
      } catch (error) {
        console.error("Planuf Firebase auth listener failed.", error);
        if (cancelled) return;
        setAuthReady(true);
        setAuthUser(null);
        setFirebaseReady(false);
        setSaveStatus("Login required");
      }
    }

    void connectAuthListener();

    return () => {
      cancelled = true;
      unsubscribe?.();
    };
  }, []);

  useEffect(() => {
    if (!hydratedRef.current) return;
    setSaveStatus("Saving...");
    const saveNumber = saveCounterRef.current + 1;
    saveCounterRef.current = saveNumber;

    const timer = window.setTimeout(() => {
      async function persistState() {
        try {
          saveStateToStorage(state);
          if (firebaseReady && authUser) {
            await saveStateToFirebase(state);
            if (saveCounterRef.current === saveNumber) setSaveStatus("Firebase synced");
          } else if (saveCounterRef.current === saveNumber) {
            setSaveStatus(authUser ? "Saved locally" : "Login required");
          }
        } catch (error) {
          console.error("Planuf save failed", error);
          if (saveCounterRef.current === saveNumber) setSaveStatus("Save failed");
        }
      }
      void persistState();
    }, 900);

    return () => window.clearTimeout(timer);
  }, [authUser, firebaseReady, state]);

  const currentUser = useMemo(
    () => state.users.find((user) => user.id === state.currentUserId) ?? state.users[0],
    [state.currentUserId, state.users]
  );

  function updateState(updater: (current: AppState) => AppState) {
    setSaveStatus("Unsaved changes");
    setState((current) => updater(current));
  }

  async function login(username: string, password: string) {
    setSaveStatus("Connecting to Firebase...");
    const signedInUser = await signInWithPlanufUsername(username, password);
    setAuthUser(signedInUser);
    await hydrateForUser(signedInUser);
  }

  async function logout() {
    await signOutOfPlanufFirebase();
    setAuthUser(null);
    setFirebaseReady(false);
    setSaveStatus("Login required");
  }

  return {
    state,
    setState: updateState,
    currentUser,
    saveStatus,
    authReady,
    authUser,
    login,
    logout
  };
}
