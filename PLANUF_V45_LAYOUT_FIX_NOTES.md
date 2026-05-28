# Planuf v45 layout fix

This build is a live-data-safe UI-only update.

Changes:
- Rebuilt the Profile modal header layout without using the exported JSON.
- Keeps the profile name and role clear instead of allowing icon controls to crush the text.
- Places the cog, archive, and delete icons in one clean, same-sized action row.
- Keeps the close X small and separate from the icon row.
- Replaces archive/delete assets with true-alpha PNG versions made from the supplied silver/metal icon images.
- Repositions dictation microphone buttons inside one-line fields and larger text areas.
- Removes reliance on the broken in-app layout builder workflow.

Live-data safety:
- Does not seed users.
- Does not reset users.
- Does not overwrite Firebase Auth users.
- Does not overwrite Firestore user/profile records.
- Changes app UI/CSS/assets only.
