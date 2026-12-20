This is the Monkmode Expo / React Native mobile application (Expo SDK 58.1.4, React Native 0.88). Prioritize mobile-first performance, accessibility, and backend connectivity.

## Commands

```sh
npx expo install <package>  # Resolve SDK 58-compatible versions
npx expo install --check    # Verify dependency alignment
npx expo-doctor             # Diagnose config and dependency issues
npx expo start              # Start the dev server
npm run lint                # oxlint static analysis
npm run typecheck           # TypeScript checkJs verification
```

Run `npm run lint`, `npm run typecheck`, and `npx expo-doctor` before declaring any task done.

## Architecture & Conventions

- `App.js` owns tab navigation (`sanctuary`, `focus`, `rituals`, `journal`) and shared live backend state. Keep `FocusScreen` mounted when switching tabs so active timers never drift or reset.
- All backend calls go through `src/api/client.js`, configured via `EXPO_PUBLIC_API_URL` in `mobile/.env`.
- Use `useWindowDimensions()` instead of static module-level `Dimensions.get('window')` for resizable window compatibility in Expo SDK 58.
- Never create or edit generated `ios/` or `android/` folders manually; configure native settings in `app.json`.
- Build Android APKs via `npx eas-cli@latest build --platform android --profile preview`.
