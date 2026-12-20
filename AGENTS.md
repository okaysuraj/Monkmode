# Maintaining Monkmode

- Read `architecture.md` for app boundaries and commands.
- Keep `backend/`, `frontend/`, and `mobile/` independently installable. Each owns its package manifest, lockfile, dependencies, and assets.
- Do not create a root package manifest, root lockfile, workspace configuration, Docker compose file, or shared `node_modules`.
- The backend connects directly to Neon PostgreSQL cloud (`DATABASE_URL`).
- The web frontend is a standalone marketing landing page; the mobile app is the full-fledged backend-connected application.
- Prefer direct functions, explicit imports, and one clear responsibility per module. Explain non-obvious decisions with short comments.
- Keep agent guidance, architecture documentation, and license notices.
- Do not retain generated output, logs, temporary scripts, or test files in the repository. Run temporary verification outside the repository when needed.
- After changes, run web lint/build, mobile lint/typecheck/expo-doctor, and check an Android export when mobile code changes. Verify backend syntax and routes carefully (and test against a disposable database whenever `DATABASE_URL` is available).
