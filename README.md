# Cricket Team Hub

Mobile-first progressive web app for a local cricket team.

## Stack

React, TypeScript, Vite, Material UI, React Router, Firebase, date-fns and vite-plugin-pwa.

## Setup

1. Run `npm install`.
2. Copy `.env.example` to `.env` and add Firebase values when ready.
3. Run `npm run dev`.

Firebase is optional for Phase 1; the application shell runs without `.env`.

## Commands

`npm run dev` · `npm run typecheck` · `npm run lint` · `npm run test` · `npm run build`

## Architecture

`src/features` contains product areas, `src/services` isolates external integrations, `src/theme` owns visual tokens, and `src/layouts` contains responsive shell layout. Firebase configuration is centralized in `src/services/firebase/firebase.ts`.

## Deployment

Firebase Hosting targets are configured:

- Development: `https://tuktukxi-dev.web.app`
- Production: `https://tuktukxi.web.app`

Build first, then deploy only the required target:

```powershell
npm.cmd run build
firebase.cmd deploy --only hosting:dev
firebase.cmd deploy --only hosting:prod
```

PWA icons use the Tuk Tuk XI crest at `public/icons/icon-192.png` and `public/icons/icon-512.png`.
