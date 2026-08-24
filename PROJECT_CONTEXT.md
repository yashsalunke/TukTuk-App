# Project Context

## Purpose
Mobile-first PWA for a local cricket team. This file is the working context for future sessions.

## Current phase
All local phases are implemented and validated. Firebase Messaging delivery is intentionally deferred; Hosting release setup remains external.

## Decisions
- Build directly in this repository; no nested app folder.
- Firebase will be configured only through Vite environment variables.
- No real Firebase features or cricket data in Phase 1.

## Stack and architecture
- React, TypeScript strict mode, Vite, Material UI, React Router, Firebase, date-fns, vite-plugin-pwa, ESLint and Vitest.
- Responsive `AppShell`: bottom navigation on mobile and permanent drawer on desktop.
- Login remains in `src/features/placeholders`; product feature routes are implemented outside that foundation folder.
- Firebase initialization is safe when no environment values exist (`firebaseApp` is undefined).

## Implemented
- Login placeholder plus implemented Home, Matches, Stats, Team, More, Admin, polls, forms, awards and imports routes.
- PWA manifest/service worker configuration uses branded Tuk Tuk XI PNG icons at `public/icons/icon-192.png` and `public/icons/icon-512.png`.
- `.env.example`, `.gitignore`, README and roadmap.
- Firebase Auth session provider, Google sign-in/out, and Firestore `users/{uid}` document creation/backfill.
- Login state/error UI, authentication loading state, protected route infrastructure, and admin-only `/admin` route guard.
- Typed `TeamSettings` and `Player` models, Firebase repositories, team settings admin form, player directory, and player detail pages.
- Three clearly isolated fictional players/settings act as a no-Firebase development fallback.
- Typed `Match` model, Firebase `matches` repository, upcoming-match list, and mobile-safe match detail page with maps link support.
- Dashboard next-match card plus protected `/admin/matches` scheduling and cancel/reopen controls.
- Admin match management also supports confirmed deletion of a match and its known innings, availability, and squad-selection records.
- Live match availability responses in `availability`, plus live Playing XI/reserve selections in `squadSelections`.
- Client-side `pdfjs-dist` extraction, page-level PDF text models, CricHeroes provider/parser abstraction, warnings, and preview shell. No scorecard parsing or Firestore import occurs.
- PDF.js worker is bundled through Vite using `pdf.worker.min.mjs?url`.
- Observed four-page scorecard structure: details, squad, first innings, second innings. Parser handles teams, toss/result text, innings totals, batting/bowling table patterns, and correct overs-to-balls conversion.
- Captains have an intervening `(c)` marker in CricHeroes tables; parser normalizes it from player names.
- Scorecard parsing also normalizes `(WK)` and `(C & WK)` player suffixes while retaining names with any number of words.
- Completed matches render imported innings scorecards; availability appears only for non-completed matches.
- Imported scorecard PDFs are uploaded to Firebase Storage at `scorecards/{matchId}/...`; completed scorecards display View PDF and Download buttons. Match deletion also removes the stored PDF when a Storage path exists.
- Match history supports upcoming and completed sections, opponent search, result cards, and scorecard details.
- Player career statistics, batting/bowling leaderboards, and unit-tested rate calculations aggregate imported innings.
- Stats are filtered to the configured team name (for example, Tuk Tuk matches Tuk Tuk 11): batting is counted only in team innings and bowling only against the team. Bowling economy uses recorded bowling balls.
- Stats render as independent batting and bowling tables in two columns on desktop. On mobile, each leaderboard is a collapsed accordion with independent sorting by batting runs/average/strike rate and bowling wickets/economy/runs conceded.
- Imported match opponents are identified from cleaned innings batting-team data. Admin rebuild clears then repopulates every completed scorecard opponent from those headers; direct editing remains available.
- The permanent desktop drawer reserves 240px in the layout; main content/table columns use shrink-safe sizing and horizontal table scrolling to avoid overlap.
- New scorecard imports explicitly persist `isTeamBatting` per innings from the configured team name (Tuk Tuk 11), so they do not depend on batting order. Older imports use the team-name fallback and can be re-imported to gain explicit tags.
- Draft Firestore security rules and Firebase production checklist added; neither is deployed automatically.
- Admin announcement publishing at `/admin/announcements`; announcements appear in the More hub.
- Home shows an Admin panel button only when the loaded user profile role is `admin`.
- Admin Player management is routed at `/admin/players`; router has a friendly error element.
- Stats uses a Firestore `collectionGroup('innings')` query; rules include a recursive innings read match.
- Firestore rules are deny-by-default using a final catch-all match.
- Security rules explicitly cover announcements, awards, polls and forms, including owner-only response writes.
- Engagement creator at `/admin/engagement` can create base poll, form and award documents.
- Poll voting and dynamic form submission are routed at `/polls` and `/forms`.
- Dynamic form rendering supports text, number, select, radio, checkbox, textarea, and date types; creator schema still uses per-line definitions.
- A Vite inject-manifest service worker handles both PWA precaching and Firebase Messaging background notifications. `services/firebase/notifications.ts` requests browser permission and retrieves an FCM token only when `VITE_FIREBASE_VAPID_KEY` is configured; **More → Notification settings** exposes this flow.

## Pending
- Firebase Hosting is configured via `firebase.json` and `.firebaserc` for project `tuktukxi`: `dev` → `tuktukxi-dev` and `prod` → `tuktukxi`. Both publish `dist`, support SPA deep links, and prevent service-worker caching. Deployment remains intentionally manual. The Firebase project also has an unassigned `tuktukdev` Hosting site; do not change targets or delete it without user direction.
- Public visitors can browse team settings, players, matches, scorecards, statistics, announcements, awards, polls and forms. Sign-in remains required only for personal responses (availability, voting and form submission) and administrative actions. A global permission-denied notice plus action-specific messages explain access failures.
- The header/drawer and home title read the team name from `teamSettings/main`; clicking the name returns home. Successful Google sign-in redirects home.
- External release setup only: publish `storage.rules` and deploy Hosting. Notification delivery is deferred by request.
- Firestore uses `users`, `teamSettings/main`, `players`, and `matches` when Firebase is configured.
- Admin player management supports creation, editing, activation, and explicit one-to-one app-user linking. Linking is only performed by an admin after a user has signed in; existing conflicting links are safely cleared.
- Admin Players can create missing Tuk Tuk players from completed scorecard innings. The admin-panel button is displayed beside Sign out for admins.
- Admin player cards support deletion with confirmation; deleting a player safely unlinks any connected app user while leaving historic scorecard records intact.
- The admin UI no longer exposes bulk opponent-name rebuild or scorecard-driven player creation actions.
- Every new scorecard import checks the Tuk Tuk batting/bowling rows against the player directory and creates missing active players automatically.
- Browser title now follows `teamSettings/main.teamName`. The favicon, Apple touch icon, PWA manifest, and notification icon use the Tuk Tuk 11 artwork with a versioned URL to refresh cached icons after deployment.
- Manual match scheduling removes optional `undefined` values before writing to Firestore and displays/logs the actual scheduling error if a write still fails.
- Global UI foundation is mobile-first: readable typography, clearer cards, form controls, tap targets, navigation spacing, and safe top-bar truncation for long team names.
- Imported match summaries are parsed into separate toss and result fields so match cards and detail pages no longer display raw scorecard text as one line.
- Structured scorecards display batting strike rate plus bowling overs and economy; older innings without bowling-ball data show a dash for unavailable values.
- The More screen links to active team forms. Form creation reports success/failure, and the Forms page now has sign-in guidance, an empty state, and loading errors.
- Forms have shareable `/forms/:formId` URLs. Unauthenticated visitors can open a form, then sign in; sign-in creates/updates their user profile before redirecting them back to the exact form URL.
- Admin → Responses provides grouped poll votes and form answers with responding member names. It is protected by the existing admin route and Firestore rules.
- Admin form-response groups can download real `.xlsx` workbooks with one row per member and one column per form field.
- Admin form responses also render in an on-page horizontally scrollable table with member and field columns.
- Engagement domain types and Firestore access are now separated into `models/Engagement.ts` and `services/firebase/engagement.ts` for reusable forms/polls/response modules.
- Admin → Member roles assigns existing signed-in users as Admin, Captain, Manager, or Player. An admin cannot remove their own admin role; player removal remains in Admin → Players.
- Admin → Matches supports editing existing match metadata, including historic date, timing, availability deadline, venue/ground, format, overs, and notes for backfill.
- Player detail pages show Tuk Tuk-only career batting and bowling statistics from completed imported innings.
- Admin player add/edit uses a popup dialog, making the editor immediately visible on mobile and desktop.
- Upcoming fixtures sort nearest first; completed matches sort newest first.

## Commands
- `npm run dev`, `npm run typecheck`, `npm run lint`, `npm run test`, `npm run build`

## Validation
- Prettier formatted all TypeScript, TSX, JavaScript, JSON, CSS, HTML, and Firebase rules files on 2026-08-24.
- `npm run typecheck`, `npm run lint`, `npm run test` (12 tests), and `npm run build` passed on 2026-08-24 after the icon-reference and dynamic site-title update. Production build still warns about the large initial bundle and PDF worker only.
- `npm run typecheck`, `npm run lint`, `npm run test` (12 tests), and `npm run build` passed on 2026-08-24 after the manual match scheduling fix. Production build still warns about the large initial bundle and PDF worker only.
- `npm run typecheck`, `npm run lint`, `npm run test` (12 tests), and `npm run build` passed on 2026-08-24 after the mobile-first UI pass. Production build still warns about the large initial bundle and PDF worker only.
- `npm run typecheck`, `npm run lint`, `npm run test` (13 tests), and `npm run build` passed on 2026-08-24 after imported match-result formatting was added. Production build still warns about the large initial bundle and PDF worker only.
- `npm run typecheck`, `npm run lint`, `npm run test` (13 tests), and `npm run build` passed on 2026-08-24 after match ordering was updated. Production build still warns about the large initial bundle and PDF worker only.
- `npm run typecheck`, `npm run lint`, `npm run test` (13 tests), and `npm run build` passed on 2026-08-24 after structured innings scorecards were added. Production build still warns about the large initial bundle and PDF worker only.
- `npm run typecheck`, `npm run lint`, `npm run test` (13 tests), and `npm run build` passed on 2026-08-24 after scorecard strike-rate, overs, and economy columns were added. Production build still warns about the large initial bundle and PDF worker only.
- `npm run typecheck`, `npm run lint`, `npm run test` (13 tests), and `npm run build` passed on 2026-08-24 after forms navigation and feedback were added. Production build still warns about the large initial bundle and PDF worker only.
- `npm run typecheck`, `npm run lint`, `npm run test` (13 tests), and `npm run build` passed on 2026-08-24 after shareable form URLs and return-after-sign-in were added. Production build still warns about the large initial bundle and PDF worker only.
- `npm run typecheck`, `npm run lint`, `npm run test` (13 tests), and `npm run build` passed on 2026-08-24 after the admin responses screen was added. Production build still warns about the large initial bundle and PDF worker only.
- `npm run typecheck`, `npm run lint`, `npm run test` (13 tests), and `npm run build` passed on 2026-08-24 after Excel form-response export was added. Production build still warns about the large initial bundle and PDF worker only; the XLSX dependency increases that bundle.
- `npm run typecheck`, `npm run lint`, `npm run test` (13 tests), and `npm run build` passed on 2026-08-24 after tabular on-page form responses were added. Production build still warns about the large initial bundle and PDF worker only; the XLSX dependency increases that bundle.
- `npm run typecheck`, `npm run lint`, `npm run test` (13 tests), and `npm run build` passed on 2026-08-24 after the engagement module refactor. Production build still warns about the large initial bundle and PDF worker only; the XLSX dependency increases that bundle.
- `npm run typecheck`, `npm run lint`, `npm run test` (13 tests), and `npm run build` passed on 2026-08-24 after admin member-role management was added. Production build still warns about the large initial bundle and PDF worker only; the XLSX dependency increases that bundle.
- `npm run typecheck`, `npm run lint`, `npm run test` (13 tests), and `npm run build` passed on 2026-08-24 after historical match backfill editing was added. Production build still warns about the large initial bundle and PDF worker only; the XLSX dependency increases that bundle.
- `npm run typecheck`, `npm run lint`, `npm run test` (13 tests), and `npm run build` passed on 2026-08-24 after player-detail career statistics were added. Production build still warns about the large initial bundle and PDF worker only; the XLSX dependency increases that bundle.
- `npm run typecheck`, `npm run lint`, `npm run test` (13 tests), and `npm run build` passed on 2026-08-24 after the player edit interaction fix. Production build still warns about the large initial bundle and PDF worker only; the XLSX dependency increases that bundle.
- `npm run typecheck`, `npm run lint`, `npm run test` (13 tests), and `npm run build` passed on 2026-08-24 after moving player add/edit into a popup dialog. Production build still warns about the large initial bundle and PDF worker only; the XLSX dependency increases that bundle.
- `npm run typecheck`, `npm run lint`, `npm run test` (13 tests), and `npm run build` passed on 2026-08-24 after removing the bulk opponent-rebuild and scorecard-player-creation admin actions. Production build still warns about the large initial bundle and PDF worker only; the XLSX dependency increases that bundle.
- `npm run typecheck`, `npm run lint`, `npm run test` (13 tests), and `npm run build` passed on 2026-08-24 after automatic missing-player creation was added to scorecard imports. Production build still warns about the large initial bundle and PDF worker only; the XLSX dependency increases that bundle.
- `npm run typecheck`, `npm run lint`, `npm run test`, and `npm run build` passed on 2026-08-24 after the combined PWA/Firebase Messaging worker was added. Production build warns about the large initial bundle and PDF worker only.
- `npm run typecheck`, `npm run lint`, `npm run test`, and `npm run build` passed on 2026-08-24 after public-read/auth-action access changes. Production build still warns about the large initial bundle and PDF worker only.
- `npm run typecheck`, `npm run lint`, `npm run test`, and `npm run build` passed on 2026-08-24 after branded PWA icon assets were added. Production build still warns about the large initial bundle and PDF worker only.
- Scorecard parser regression tests pass for `(c)`, `(WK)`, `(C & WK)`, CricHeroes `(RHB)`/`(LHB)` markers, spaced/attached parenthesized aliases, substitute catches, wicketkeeper catches (`†`), stumpings, run-outs, `hit wkt`, valid “To Bat” rows, blank “To Bat” fields, and multi-word names (including five words). An 11-vs-11 innings case passes. Existing imported scorecards must be re-imported to receive parser corrections.
- `npm run typecheck`, `npm run lint`, `npm run test`, and `npm run build` passed on 2026-08-24 after Storage-backed scorecard upload/download support was added.
- Build warns that the initial client bundle is over 500 kB; route-level lazy loading can be considered when feature pages become substantive.
- `npm run typecheck`, `npm run lint`, and `npm run build` passed after Phase 3.
- `npm run typecheck`, `npm run lint`, and `npm run build` passed after the Phase 4 match read/detail foundation.
- `npm run typecheck`, `npm run lint`, and `npm run build` passed after Phase 4 completion.
- `npm run typecheck`, `npm run lint`, and `npm run build` passed after the Phase 5 response and squad-selection work.
- Final local validation passed: typecheck, lint, Vitest tests and production build.
- `npm run typecheck`, `npm run lint`, `npm run test` (9 tests), and `npm run build` passed on 2026-08-24 after mobile leaderboard accordions were added. Production build still warns about the large initial bundle and PDF worker only.
- `npm run typecheck`, `npm run lint`, `npm run test` (10 tests), and `npm run build` passed on 2026-08-24 after imported opponent-name repair was added. Production build still warns about the large initial bundle and PDF worker only.
- `npm run typecheck`, `npm run lint`, `npm run test` (11 tests), and `npm run build` passed on 2026-08-24 after PDF footer-safe team-name extraction was added. Production build still warns about the large initial bundle and PDF worker only.
- `npm run typecheck`, `npm run lint`, `npm run test` (11 tests), and `npm run build` passed on 2026-08-24 after completed-match opponent repair and direct editing were added. Production build still warns about the large initial bundle and PDF worker only.
- `npm run typecheck`, `npm run lint`, `npm run test` (12 tests), and `npm run build` passed on 2026-08-24 after the clear-and-rebuild opponent flow and PDF-footer cleanup were added. Production build still warns about the large initial bundle and PDF worker only.
- `npm run typecheck`, `npm run lint`, `npm run test` (12 tests), and `npm run build` passed on 2026-08-24 after admin player editing and account linking were added. Production build still warns about the large initial bundle and PDF worker only.
- `npm run typecheck`, `npm run lint`, `npm run test` (12 tests), and `npm run build` passed on 2026-08-24 after moving admin access to More and adding scorecard player creation. Production build still warns about the large initial bundle and PDF worker only.
- `npm run typecheck`, `npm run lint`, `npm run test` (12 tests), and `npm run build` passed on 2026-08-24 after moving the admin-panel button beside Sign out. Production build still warns about the large initial bundle and PDF worker only.
- `npm run typecheck`, `npm run lint`, `npm run test` (12 tests), and `npm run build` passed on 2026-08-24 after safe player deletion was added. Production build still warns about the large initial bundle and PDF worker only.
