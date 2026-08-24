# Firebase production checklist

1. Enable Google Authentication and Firestore.
2. Set Firestore rules from `firestore.rules` in Firebase Console and test with a player and admin account. Re-publish rules after updates; the stats collection-group query needs the `/{path=**}/innings/{inning}` read rule.
   All unlisted paths are intentionally denied by the catch-all rule.
3. Add each player's `playerId` and matching player's `linkedUserId`.
4. In **Project settings → Cloud Messaging → Web Push certificates**, generate/copy the VAPID public key and set `VITE_FIREBASE_VAPID_KEY` in `.env`. It is a public browser key, not a secret.
5. Run a production build. It emits the Firebase Messaging-capable PWA service worker. In the deployed app, open **More → Notification settings** and allow the browser prompt. Store the resulting token in your notification backend before sending FCM messages.
6. Firebase Hosting targets are configured: `dev` → `https://tuktukxi-dev.web.app` and `prod` → `https://tuktukxi.web.app`. Both publish `dist` and rewrite every app route to `index.html`. Before a release, run `npm.cmd run build`, then `firebase.cmd deploy --only hosting:dev` or `firebase.cmd deploy --only hosting:prod`. No deployment is performed automatically.
7. PWA icon assets are already configured from the Tuk Tuk XI crest.
8. Publish `storage.rules` in Firebase Console → Storage → Rules. It permits public viewing of scorecard PDFs and admin-only uploads/deletes under `scorecards/{matchId}/`.

## Current collection layout

`users`, `players`, `teamSettings`, `matches`, `matches/{matchId}/innings`, `availability`, `squadSelections`, and `imports`.

The rules also explicitly reserve `announcements`, `awards`, `polls`, `pollResponses`, `forms`, and `formResponses` for their planned feature workflows.
