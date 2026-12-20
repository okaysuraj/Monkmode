# Monkmode

Monkmode is a Kyoto-inspired focus and discipline platform split into three independent applications:

| App | Role | Stack | Deployment |
| --- | --- | --- | --- |
| [`backend/`](./backend/README.md) | REST API and database schema | Node.js (ESM), Express 5, `pg`, Neon PostgreSQL | Render |
| [`frontend/`](./frontend/README.md) | Marketing landing page & interactive 3D showcase | React 19, Three.js, Vite 8 | Netlify |
| [`mobile/`](./mobile/README.md) | Full-fledged native mobile application | Expo SDK 58.1.4, React Native 0.88, React 19 | Android APK via EAS |

Each application manages its own `package.json`, `package-lock.json`, and `node_modules`. There is no root package manifest, workspace, or Docker setup — the backend connects directly to **Neon PostgreSQL cloud**.

## Requirements

- **Node.js** `22.13+` (or `24.3+` / `26+`; required by Expo SDK 58)
- **Neon PostgreSQL** database connection string (`DATABASE_URL`)
- **Expo Go** (SDK 58) or EAS CLI for mobile testing and Android APK builds

## Quick Start

### 1. Backend API (`backend/`)

```sh
cd backend
npm ci
cp .env.example .env   # PowerShell: Copy-Item .env.example .env
# Set DATABASE_URL in .env to your Neon PostgreSQL connection string
npm run db:init
npm run db:seed
npm run dev
```

Verify the API is online at `http://localhost:5000/api/health`.

### 2. Mobile Application (`mobile/`)

```sh
cd mobile
npm ci
cp .env.example .env   # PowerShell: Copy-Item .env.example .env
# Set EXPO_PUBLIC_API_URL to your local backend IP or deployed Render URL
npm start
```

The mobile app includes four backend-connected tabs:
- **Sanctuary** — Kyoto storytelling, field notes modal, live chapters from `/api/chapters`, and daily summary
- **Focus** — Wall-clock-accurate countdown timer (`deep_work`, `zazen`, `meditation`, `reading`) synced to `/api/sessions`
- **Rituals** — Daily discipline tracker with create, log, undo, and delete synced to `/api/rituals`
- **Journal** — Live backend health & latency, stats overview, mode breakdown, and paginated history

### 3. Web Marketing Landing Page (`frontend/`)

```sh
cd frontend
npm ci
npm run dev
```

The web frontend showcases the Monkmode experience with a live WebGL Three.js Kyoto sanctuary scene and does not call the backend API.

## Verification Commands

```sh
# Backend syntax check
cd backend && npm run db:init && npm run db:seed

# Web landing page
cd frontend && npm run lint && npm run build

# Mobile app
cd mobile && npm run lint && npm run typecheck && npx expo-doctor
```

See [`architecture.md`](./architecture.md) for detailed module boundaries and deployment settings.
