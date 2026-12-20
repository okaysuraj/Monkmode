# Monkmode Backend

Express 5 REST API connected directly to **Neon PostgreSQL cloud** using `pg`.

## Setup

```sh
npm ci
cp .env.example .env   # PowerShell: Copy-Item .env.example .env
```

Set `DATABASE_URL` in `.env` to your Neon PostgreSQL connection string (TLS is enabled automatically for `*.neon.tech`, `sslmode=require`, `sslmode=verify-full`, and `NODE_ENV=production`).

```sh
npm run db:init   # Create tables and indexes
npm run db:seed   # Insert default chapters and rituals (idempotent)
npm run dev       # Start API with node --watch on PORT (default 5000)
```

> `npm run db:reset` drops all application tables, recreates the schema, and re-seeds. Use it only on disposable or intentionally reset databases.

## Environment Variables

| Variable | Required | Description |
| --- | --- | --- |
| `DATABASE_URL` | Yes | Neon PostgreSQL cloud connection string (pooled URL recommended for runtime) |
| `PORT` | No | HTTP port (default `5000`; Render supplies this in production) |
| `NODE_ENV` | No | `development` or `production` |
| `CORS_ORIGIN` | No | Comma-separated allowed web origins (`*` allows all without credentials) |
| `DATABASE_SSL_REJECT_UNAUTHORIZED` | No | Set to `false` only if using a database with a self-signed certificate |

## API Endpoints

All endpoints return JSON in the shape `{ success, message, data }` (or `{ success: false, message, errors? }` on failure).

| Method | Path | Description |
| --- | --- | --- |
| `GET` | `/` | Service banner |
| `GET` | `/api` | API metadata and endpoint index |
| `GET` | `/api/health` | Database connectivity and latency (`200` healthy, `503` unavailable) |
| `GET` | `/api/chapters` | List ordered sanctuary chapters |
| `GET` | `/api/chapters/:id` | Fetch a single chapter by ID |
| `GET` | `/api/sessions` | Paginated focus session history (`limit` 1–100, `offset` >= 0) |
| `POST` | `/api/sessions` | Record a focus session (`duration_minutes` 1–1440, `mode`, optional `chapter_id`, `notes`) |
| `GET` | `/api/sessions/stats` | Overall totals, today's totals, and mode breakdown |
| `DELETE` | `/api/sessions/:id` | Delete a focus session by UUID |
| `GET` | `/api/rituals` | List active rituals with today's completion status |
| `POST` | `/api/rituals` | Create a new ritual (`title`, `category`, `target_daily_minutes`, optional `japanese_title`, `description`) |
| `POST` | `/api/rituals/:id/log` | Upsert today's completion log for a ritual |
| `DELETE` | `/api/rituals/:id/log` | Remove today's completion log for a ritual |
| `DELETE` | `/api/rituals/:id` | Delete a ritual and its logs |

## Production Deployment (Render)

- **Root Directory:** `backend`
- **Build Command:** `npm ci --omit=dev`
- **Start Command:** `npm start`
- **Environment:** `NODE_ENV=production`, `DATABASE_URL=<neon-url>`, `CORS_ORIGIN=<deployed-origin>`
- Run `npm run db:init` and `npm run db:seed` deliberately against your Neon database; server startup does not modify schema or seed data.
