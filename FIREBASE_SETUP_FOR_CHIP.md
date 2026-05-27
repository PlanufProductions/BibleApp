# Planuf Productions Firebase Spark Setup

This version is configured for the live GitHub Pages URL:

```text
https://planufproductions.github.io/BibleApp/
```

GitHub Pages hosts the app. Firebase Spark is used for **Email/Password Authentication** and **Firestore data only**.

**Firebase Storage is not used in this build.** Image/video upload has been paused so the app stays compatible with the Spark plan.

## Authentication model

Anonymous Authentication is not used.

Users log in with:

```text
username + password
```

Firebase still requires an email behind the scenes, so the app generates a hidden Firebase Auth email from the username:

```text
username@planuf.org
```

Example:

```text
chip -> chip@planuf.org
alex -> alex@planuf.org
```

The user never has to type the hidden email address.

## Remembered login on the same device

Firebase Auth uses local browser persistence. After a user logs in successfully, the same browser/device should reopen the app already signed in until the user logs out, clears site data, changes browser profile, or Firebase invalidates the session.

The login screen remembers the last typed username on that device. It does not store the password itself. Password storage should be handled by the browser/device password manager.

For Face ID / Touch ID behaviour on iPhone, iPad or Mac: save the Planuf login into iCloud Keychain or the browser password manager when prompted. Safari/Chrome can then use Face ID or Touch ID to fill the password. A normal GitHub Pages web app cannot directly scan a face itself; true native biometric unlock would require either a native Capacitor build or a later WebAuthn/passkey implementation.

## First admin account still needs creating manually

Because the app requires Firebase Email/Password login, one first admin account must exist before the app can open and create more users.

In Firebase Console:

1. Go to **Authentication > Sign-in method**.
2. Enable **Email/Password**.
3. Do **not** enable Anonymous.
4. Go to **Authentication > Users**.
5. Add the first admin user manually.

Recommended first account:

```text
Email: chip@planuf.org
Password: choose a temporary password, at least 6 characters
```

After that account logs into the app as username `chip`, the app will sync the local seeded Chip admin profile to Firestore and future users can be created from **Admin > People and Logins**.

## Firebase Console setup

1. Open Firebase Console.
2. Select project `planufproductions-d1484`.
3. Go to **Authentication > Sign-in method**.
4. Enable **Email/Password**.
5. Leave **Anonymous** disabled.
6. Go to **Authentication > Settings > Authorised domains**.
7. Add:

```text
planufproductions.github.io
```

8. Go to **Firestore Database** and create the database if it does not exist.
9. Paste `firestore.rules` into **Firestore Database > Rules** and publish.

Do not set up Storage for this Spark build.

## Firestore collections used

The app stores data in:

- `users`
- `usersByUid`
- `profiles`
- `ideas`
- `productionBudgets`
- `socialBudgets`
- `marketingPlans`
- `scheduleItems`
- `messages`
- `messageThreads`
- `equipment`
- `rateCards`
- `suppliers`
- `adminSettings`

`usersByUid` is a helper collection that maps Firebase Auth UID values back to app users. It is useful for future stricter role-based rules.

## Media uploads

Image/video upload is paused in this version.

The app no longer imports Firebase Storage and does not upload to these paths:

```text
ideaMedia/...
marketingMedia/...
profileMedia/...
```

For now, add references as text links or notes inside idea descriptions, content piece descriptions, or profile notes.

Later options:

1. Upgrade to Firebase Blaze and re-enable Firebase Storage.
2. Add a separate Google Drive/App Script upload bridge.
3. Store tiny Firestore thumbnails only, if really needed.

## GitHub Pages deployment

The app is configured for the `/BibleApp/` subpath.

Build locally with:

```bash
npm install
npm run build
```

Then upload/deploy the generated `dist` folder through GitHub Pages, or use the included GitHub Actions workflow.

## Current security level

These rules require Firebase Email/Password sign-in and block Anonymous Auth users.

This is still an internal alpha security model: any signed-in Email/Password user can read/write app data. That keeps testing straightforward and avoids locking you out during setup.

For the later production version, tighten this by using `usersByUid` and only allowing admins to create/edit users, rate cards, suppliers and admin settings.

## Firestore rules included

```js
rules_version = '2';

service cloud.firestore {
  match /databases/{database}/documents {
    function emailPasswordSignedIn() {
      return request.auth != null
        && request.auth.token.firebase.sign_in_provider == 'password';
    }

    match /users/{documentId} {
      allow read, write: if emailPasswordSignedIn();
    }

    match /usersByUid/{uid} {
      allow read, write: if emailPasswordSignedIn();
    }

    match /profiles/{documentId} {
      allow read, write: if emailPasswordSignedIn();
    }

    match /ideas/{documentId} {
      allow read, write: if emailPasswordSignedIn();
    }

    match /productionBudgets/{documentId} {
      allow read, write: if emailPasswordSignedIn();
    }

    match /socialBudgets/{documentId} {
      allow read, write: if emailPasswordSignedIn();
    }

    match /marketingPlans/{documentId} {
      allow read, write: if emailPasswordSignedIn();
    }

    match /scheduleItems/{documentId} {
      allow read, write: if emailPasswordSignedIn();
    }

    match /messages/{documentId} {
      allow read, write: if emailPasswordSignedIn();
    }

    match /messageThreads/{documentId} {
      allow read, write: if emailPasswordSignedIn();
    }

    match /equipment/{documentId} {
      allow read, write: if emailPasswordSignedIn();
    }

    match /rateCards/{documentId} {
      allow read, write: if emailPasswordSignedIn();
    }

    match /suppliers/{documentId} {
      allow read, write: if emailPasswordSignedIn();
    }

    match /adminSettings/{documentId} {
      allow read, write: if emailPasswordSignedIn();
    }

    match /{document=**} {
      allow read, write: if false;
    }
  }
}

```
