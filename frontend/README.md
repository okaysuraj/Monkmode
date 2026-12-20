# Monkmode Web Landing Page

Standalone marketing and showcase site built with **React 19**, **Three.js**, and **Vite 8**.

This application presents the Kyoto sanctuary experience and product capabilities in live WebGL. All full interactive tracking features (focus timer, daily rituals, and journal analytics) live in the native [`mobile/`](../mobile/README.md) application.

## Scripts

```sh
npm ci
npm run dev       # Local Vite dev server
npm run lint      # oxlint static analysis
npm run build     # Production build to dist/
npm run preview   # Preview dist/ locally
```

## Structure

- `src/App.jsx` — Page composition and deferred Three.js boot with static WebGL fallback
- `src/components/` — Hero, chapters, navigation, overlays, preloader, and footer
- `src/scene/` — Self-contained Three.js scene engine, camera, atmosphere, cloth cards, textures, and lifecycle cleanup
- `src/styles/` — Plain CSS layers imported in strict cascade order by `src/index.css`
- `public/secret-pathways-assets/` — WebP artwork and embedded fonts

## Deployment (Netlify)

- **Base directory:** `frontend`
- **Build command:** `npm run build`
- **Publish directory:** `dist`
