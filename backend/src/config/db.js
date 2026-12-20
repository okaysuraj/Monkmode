import 'dotenv/config';
import pg from 'pg';

const connectionString = process.env.DATABASE_URL?.trim();

function shouldUseSsl(urlString) {
  if (!urlString) return false;
  if (urlString.includes('sslmode=disable')) return false;
  return (
    urlString.includes('sslmode=require') ||
    urlString.includes('sslmode=verify-full') ||
    urlString.includes('.neon.tech') ||
    process.env.NODE_ENV === 'production'
  );
}

// Neon PostgreSQL cloud connections require TLS and benefit from a slightly longer
// connect timeout to absorb serverless scale-to-zero wakeups.
export const isDatabaseConfigured = Boolean(connectionString);

if (!connectionString) {
  console.warn(
    'DATABASE_URL is not set. Configure your Neon PostgreSQL connection string in backend/.env.',
  );
}

const poolConfig = connectionString
  ? {
      connectionString,
      ssl: shouldUseSsl(connectionString)
        ? { rejectUnauthorized: process.env.DATABASE_SSL_REJECT_UNAUTHORIZED !== 'false' }
        : false,
      max: 10,
      idleTimeoutMillis: 30_000,
      connectionTimeoutMillis: 10_000,
    }
  : {
      // Prevent accidental fallback to a nonexistent local Docker PostgreSQL instance.
      connectionTimeoutMillis: 2_000,
    };

export const pool = new pg.Pool(poolConfig);

// Idle pool errors occur outside request scope and must be handled explicitly.
pool.on('error', (error) => {
  console.error('Database pool error:', error.message);
});

export function ensureDatabaseConfigured() {
  if (!isDatabaseConfigured) {
    const error = new Error(
      'Database is not configured. Set DATABASE_URL to your Neon PostgreSQL connection string.',
    );
    error.statusCode = 503;
    throw error;
  }
}

export const query = (sql, params) => {
  ensureDatabaseConfigured();
  return pool.query(sql, params);
};

export async function checkDbConnection() {
  if (!isDatabaseConfigured) {
    return {
      ok: false,
      latencyMs: null,
      error: 'DATABASE_URL is not configured',
    };
  }

  const started = Date.now();
  try {
    await pool.query('SELECT 1');
    return { ok: true, latencyMs: Date.now() - started };
  } catch (error) {
    return {
      ok: false,
      latencyMs: Date.now() - started,
      error: error.message || error.code || 'Database connection failed',
    };
  }
}
