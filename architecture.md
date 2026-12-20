# Monkmode architecture

Three independent applications live in this repository. Run npm commands from the application directory. There is no root package, npm workspace, shared dependency directory, cross-application source import, or local Docker setup.

| Directory | Purpose | Stack | Deployment |
| --- | --- | --- | --- |
| `backend/` | REST API and Neon PostgreSQL schema | Express 5, `pg`, Node.js ESM | Render |
| `frontend/` | Standalone marketing landing page & Three.js scene | React 19, Three.js, Vite 8 | Netlify |
| `mobile/` | Full-fledged native application connected to the API | Expo SDK 58.1.4, React Native 0.88 | Android APK via EAS |

Use Node `22.13+`, `24.3+`, or `26+` (required by Expo SDK 58). Each application owns its `package.json`, `package-lock.json`, and local `node_modules`.

## Backend

From `backend/`:

```sh
npm ci
cp .env.example .env
# Configure DATABASE_URL to your Neon PostgreSQL cloud connection string
npm run db:init
npm run db:seed
npm run dev
```

On PowerShell, use `Copy-Item .env.example .env`. Local Docker PostgreSQL has been removed in favor of connecting directly to Neon PostgreSQL cloud with TLS enabled automatically.

- `src/server.js` starts HTTP and closes the pool cleanly on `SIGINT`/`SIGTERM`.
- `src/app.js` configures CORS (supporting native mobile requests and explicit browser origins), JSON body limits, routes, and error middleware.
- `src/routes/index.js` defines the complete API map using Express 5 native async error forwarding.
- `src/controllers/` implements chapters, focus sessions, and rituals with input validation and parameterized SQL.
- `src/utils/validation.js` holds UUID, enum, and text normalization helpers.
- `src/utils/apiResponse.js` defines the standard `{ success, message, data }` JSON shape.
- `src/middlewares/errorHandler.js` maps malformed JSON and PostgreSQL error codes (`22P02`, `23503`, `23505`, `23514`) to clean HTTP responses.
- `src/config/db.js` manages the Neon-ready connection pool, TLS detection, and health check.
- `src/db/` contains `schema.sql` (using built-in `gen_random_uuid()`), idempotent `seed.sql`, and transactional `migrate.js`.

API endpoints: `/api/health`, `/api/chapters`, `/api/chapters/:id`, `/api/sessions`, `/api/sessions/stats`, `/api/sessions/:id`, `/api/rituals`, `/api/rituals/:id/log` (`POST` & `DELETE`), and `/api/rituals/:id`. Every endpoint is actively used by the mobile application.

On Render, set the service root to `backend`, install with `npm ci --omit=dev`, and start with `npm start`. Set `DATABASE_URL`, `NODE_ENV=production`, and `CORS_ORIGIN`.

## Web (Marketing Landing Page)

From `frontend/`:

```sh
npm ci
npm run dev
npm run lint
npm run build
```

The web app is a standalone marketing showcase for Monkmode featuring a live Three.js Kyoto temple scene and static artwork fallback when WebGL is unavailable. It does not call backend API endpoints.

- `src/App.jsx` composes page sections and mounts the deferred Three.js scene with proper disposal.
- `src/components/` holds section markup and foreground artwork configuration.
- `src/scene/` contains isolated scene modules receiving explicit runtime context with zero globals.
- `src/styles/` contains plain CSS imported in cascade order by `src/index.css`.
- `public/secret-pathways-assets/` holds WebP assets and embedded web fonts.

For Netlify, set the base directory to `frontend`, build command to `npm run build`, and publish directory to `dist`.

## Mobile (Full-Fledged Application)

From `mobile/`:

```sh
npm ci
cp .env.example .env
# Set EXPO_PUBLIC_API_URL to your backend URL
npm start
npm run lint
npm run typecheck
```

The mobile app uses **Expo SDK 58.1.4**, **React Native 0.88**, **React 19.3**, and TypeScript (`checkJs: true`). It uses `useWindowDimensions()` across responsive artwork layers to support Expo SDK 58 resizable windows cleanly.

- `App.js` coordinates shared backend state, pull-to-refresh, chapter-to-focus handoff, and tab navigation (`Sanctuary`, `Focus`, `Rituals`, `Journal`).
- `src/config.js` resolves `EXPO_PUBLIC_API_URL`, timeouts, modes, categories, and duration presets.
- `src/api/client.js` implements a timeout-aware client covering every backend endpoint.
- `src/utils/format.js` contains pure duration, clock, timestamp, and label formatters.
- `src/screens/` houses `FocusScreen.js` (wall-clock timer + SVG ring), `RitualsScreen.js` (CRUD + daily logs), and `JournalScreen.js` (health card, stats, mode breakdown, paginated `FlatList`).
- `src/components/` holds reusable Kyoto presentation components, `TabBar.js`, `Navbar.js` (with live sync indicator), `CardModal.js`, and `StatusBanner.js`.
- `src/theme.js`, `src/assets.js`, and `src/images.d.ts` centralize tokens, bundled WebP assets, and types.

Verify Android bundling without creating native projects:

```sh
npx expo export --platform android --output-dir <temporary-directory>
```

Build an installable APK with EAS:

```sh
npx eas-cli@latest build --platform android --profile preview
```

## Maintenance

Retain only source, referenced assets, app configuration, app-local lockfiles, license notices, and documentation. Keep generated builds, caches, logs, `.env` secrets, and temporary verification output outside Git. Never install dependencies from the repository root.
