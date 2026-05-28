# Live-data-safe update notes

This build is patched so app updates do not seed, reset, overwrite, replace, or recreate Firebase Auth users or Firestore staff/profile records.

## Locked behaviour

- Existing users are read from Firebase.
- The browser app does not create demo/sample/default staff on startup.
- Empty Firestore collections remain empty rather than being filled from bundled demo data.
- Local browser cache may be used only as a temporary display/cache fallback, not as the source of truth after Firebase login.
- Firebase Auth deletion/disabling/restoring still requires the included secure Firebase Functions.

## Future edit rule

When editing this app, update code, layout, pages, assets, UI logic and styling only. Do not add startup seed scripts or default user writers.
