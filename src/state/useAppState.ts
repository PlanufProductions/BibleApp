import { useEffect, useMemo, useState } from "react";
import type { AppState } from "../types";
import { loadStateFromStorage, saveStateToStorage } from "../engine/persistenceEngine";
import { seedState } from "./seed";

export type SaveStatus = "Saved just now" | "Saving..." | "Unsaved changes" | "Save failed";

export function useAppState() {
  const [state, setState] = useState<AppState>(() => loadStateFromStorage(seedState));
  const [saveStatus, setSaveStatus] = useState<SaveStatus>("Saved just now");

  useEffect(() => {
    setSaveStatus("Saving...");
    const timer = window.setTimeout(() => {
      try {
        saveStateToStorage(state);
        setSaveStatus("Saved just now");
      } catch {
        setSaveStatus("Save failed");
      }
    }, 250);
    return () => window.clearTimeout(timer);
  }, [state]);

  const currentUser = useMemo(
    () => state.users.find((user) => user.id === state.currentUserId) ?? state.users[0],
    [state.currentUserId, state.users]
  );

  function updateState(updater: (current: AppState) => AppState) {
    setSaveStatus("Unsaved changes");
    setState((current) => updater(current));
  }

  return {
    state,
    setState: updateState,
    currentUser,
    saveStatus
  };
}
