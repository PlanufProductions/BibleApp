# GitHub Pages + Firebase Setup for Planuf Productions

The live app URL is:

```text
https://planufproductions.github.io/BibleApp/
```

This means the app is deployed on GitHub Pages under the `/BibleApp/` subpath. Firebase is used for Authentication, Firestore data, and Storage media uploads only.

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
12. Go to **Storage** and create the default bucket if it does not exist.
13. Paste `storage.rules` into **Storage > Rules** and publish.

## GitHub repository setup

In the `BibleApp` GitHub repository:

1. Upload/commit the full project files from this folder.
2. Go to **Settings > Pages**.
3. Under **Build and deployment**, set **Source** to **GitHub Actions**.
4. Commit to `main` or manually run the workflow called **Deploy Planuf App to GitHub Pages**.

## Important note about Firebase Hosting

Do not use `firebase deploy` to host this version unless you deliberately want a Firebase-hosted copy as well.

For this setup:

- GitHub Pages hosts the web app.
- Firebase Email/Password Auth handles login.
- Firestore stores app data.
- Firebase Storage stores uploaded idea, marketing and profile media.

The `firebase.json`, `firestore.rules`, and `storage.rules` files are still useful if you want to deploy only rules from the Firebase CLI later.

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
