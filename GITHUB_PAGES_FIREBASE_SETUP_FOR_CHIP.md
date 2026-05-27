# GitHub Pages + Firebase Spark Setup for Planuf Productions

The live app URL is:

```text
https://planufproductions.github.io/BibleApp/
```

This means the app is deployed on GitHub Pages under the `/BibleApp/` subpath. Firebase Spark is used for Authentication and Firestore data only.

**Firebase Storage is not used in this version.** Image/video upload has been paused.

## What has been set for GitHub Pages

- `vite.config.ts` uses `base: "/BibleApp/"` so the built JS/CSS assets load correctly from the GitHub Pages project path.
- `public/manifest.webmanifest` uses `start_url: "/BibleApp/"` and `scope: "/BibleApp/"` so the home-screen/PWA launch path is correct.
- `package.json` includes the homepage URL.
- `.github/workflows/deploy-github-pages.yml` is included so GitHub can build and publish the app automatically from the repository.

## Firebase Console steps still required

1. Open Firebase Console.
2. Select project `planufproductions-d1484`.
3. Go to **Authentication > Sign-in method**.
4. Enable **Email/Password**.
5. Leave **Anonymous** disabled.
6. Go to **Authentication > Settings > Authorised domains**.
7. Add this authorised domain:

```text
planufproductions.github.io
```

8. Go to **Authentication > Users**.
9. Add the first admin account manually:

```text
Email: chip@planuf.org
Password: choose a temporary password, at least 6 characters
```

10. Go to **Firestore Database** and create the database if it does not exist.
11. Paste `firestore.rules` into **Firestore Database > Rules** and publish.

No Storage setup is needed for this Spark version.

## GitHub repository upload method

Use the folder named:

```text
UPLOAD_THIS_FOLDER_CONTENTS_TO_GITHUB_BIBLEAPP
```

Upload/commit the **contents** of that folder into the root of the `BibleApp` GitHub repo.

The repo root should directly contain:

```text
index.html
assets/
manifest.webmanifest
404.html
.nojekyll
firestore.rules
```

Do not upload `UPLOAD_THIS_FOLDER_CONTENTS_TO_GITHUB_BIBLEAPP` as a folder inside the repo.

## Login behaviour

Users type only their username and password.

The app converts the username into a hidden Firebase Auth email internally:

```text
username -> username@planuf.org
```

So user `chip` signs in using username `chip`, but Firebase receives `chip@planuf.org` plus the password.

## Remembered login and Face ID / Touch ID

Firebase Auth local persistence is enabled. Once a user signs in, that device/browser should reopen the app already signed in unless the user logs out, clears site data, changes browser profile, or Firebase invalidates the session.

The app remembers the last username locally for convenience, but it does not store the password. For Face ID / Touch ID style login on Apple devices, save the password into iCloud Keychain or the browser password manager when prompted. The browser can then use Face ID or Touch ID to fill the saved password. The web app cannot directly scan a face from GitHub Pages.

A later passkey/WebAuthn login can be added, but that is a separate authentication feature and should not be confused with Firebase’s normal Email/Password login.

## Current security level

Anonymous users are blocked.

Any signed-in Email/Password user can currently read/write app data. This is suitable for internal alpha testing. Before storing real production-sensitive data, tighten the rules around the `usersByUid` helper collection so only admin users can manage people, logins and admin settings.
