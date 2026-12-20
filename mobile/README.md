# Monkmode Mobile App

Full-fledged native **Expo SDK 58.1.4** / **React Native 0.88** application connected live to the Monkmode Express 5 + Neon PostgreSQL backend.

## Features

- **Sanctuary** — Kyoto night temple aesthetic, quick-start actions, today's focus & ritual summary, interactive field notes modal, and live chapter guide loaded from `/api/chapters` and `/api/chapters/:id`.
- **Focus** — Accurate wall-clock countdown timer supporting `Deep Work`, `Zazen`, `Meditation`, and `Reading` modes, preset & custom durations, optional chapter linking, reflection notes, background-safe timing, and direct persistence to `/api/sessions`.
- **Rituals** — Daily completion progress tracker with one-tap check/undo, custom minute/note logging modal, ritual creation modal, and delete confirmation synced to `/api/rituals`.
- **Journal** — Live backend health and Neon DB latency card, overall and daily statistics, mode breakdown bars, paginated session history (`FlatList`), and delete confirmation synced to `/api/sessions` and `/api/sessions/stats`.

## Setup

```sh
npm ci
cp .env.example .env   # PowerShell: Copy-Item .env.example .env
```

Set `EXPO_PUBLIC_API_URL` in `.env` (no trailing slash):

- **Android emulator (local backend):** `http://10.0.2.2:5000`
- **iOS simulator (local backend):** `http://localhost:5000`
- **Physical device (same Wi-Fi):** `http://<your-computer-lan-ip>:5000`
- **Production (Render):** `https://<your-service>.onrender.com`

## Scripts

```sh
npm start          # Start Expo dev server
npm run android    # Start on Android
npm run ios        # Start on iOS
npm run lint       # oxlint check
npm run typecheck  # TypeScript checkJs verification
```

## Verification & Android APK Build

```sh
npx expo install --check
npx expo-doctor
npx expo export --platform android --output-dir <temporary-directory>
npx eas-cli@latest build --platform android --profile preview
```

`eas.json` configures APK output for the `preview` profile. Sign in with `npx eas-cli@latest login` and configure your Android application identifier and signing credentials before running a cloud build.
