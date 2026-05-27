# Read This First, Chip

This is the Firebase Spark-compatible Planuf app build.

Use this folder for GitHub Pages:

```text
UPLOAD_THIS_FOLDER_CONTENTS_TO_GITHUB_BIBLEAPP
```

Upload/commit the **contents** of that folder into the root of the `BibleApp` GitHub repository.

The GitHub repo root should directly contain:

```text
index.html
assets/
manifest.webmanifest
404.html
.nojekyll
firestore.rules
```

Do not upload the folder itself as a nested folder.

## Important changes in this build

- Firebase Storage has been removed from the app code.
- Image/video upload has been paused.
- Firebase Auth still uses username + password, with hidden emails like `chip@planuf.org`.
- Firebase Auth local persistence is still enabled, so same-device remembered login should work.
- Firestore remains the database.
- Only Firestore rules need to be pasted into Firebase.

## Firebase Console actions

1. Enable Email/Password Auth.
2. Keep Anonymous Auth disabled.
3. Add authorised domain: `planufproductions.github.io`.
4. Create first user manually: `chip@planuf.org`.
5. Create Firestore Database.
6. Paste `firestore.rules` into Firestore Rules.

No Storage setup is needed on Firebase Spark.
