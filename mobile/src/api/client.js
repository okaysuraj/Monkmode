import { API_BASE_URL, API_TIMEOUT_MS } from '../config';

/**
 * @typedef {Object} Chapter
 * @property {string} id
 * @property {number} order_index
 * @property {string} title
 * @property {string} japanese_title
 * @property {string | null} subtitle
 * @property {number} duration_minutes
 * @property {string | null} description
 */

/**
 * @typedef {Object} Ritual
 * @property {string} id
 * @property {string} title
 * @property {string | null} japanese_title
 * @property {string | null} description
 * @property {string} category
 * @property {number} target_daily_minutes
 * @property {boolean} is_active
 * @property {string} created_at
 * @property {boolean} completed_today
 * @property {number | null} today_minutes
 * @property {string | null} today_notes
 */

/**
 * @typedef {Object} FocusSession
 * @property {string} id
 * @property {number} duration_minutes
 * @property {string} mode
 * @property {string | null} chapter_id
 * @property {string | null} notes
 * @property {string} completed_at
 * @property {string} created_at
 * @property {string | null} [chapter_title]
 * @property {string | null} [chapter_japanese_title]
 */

/**
 * @typedef {Object} SessionStats
 * @property {{ total_sessions: number, total_focus_minutes: number, avg_duration_minutes: number | string }} overall
 * @property {{ today_sessions: number, today_minutes: number }} today
 * @property {Array<{ mode: string, session_count: number, total_minutes: number }>} modes
 */

/**
 * @typedef {Object} HealthStatus
 * @property {boolean} ok
 * @property {string} message
 * @property {number | null} latencyMs
 * @property {number | null} uptimeSeconds
 * @property {string | null} error
 * @property {string | null} environment
 */

export class ApiError extends Error {
  /**
   * @param {string} message
   * @param {number} status
   */
  constructor(message, status = 0) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

/**
 * @param {string} path
 * @param {RequestInit & { json?: unknown }} [options]
 */
async function request(path, options = {}) {
  const { json, headers, ...fetchOptions } = options;
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), API_TIMEOUT_MS);

  try {
    const response = await fetch(`${API_BASE_URL}${path}`, {
      ...fetchOptions,
      signal: controller.signal,
      headers: {
        Accept: 'application/json',
        ...(json !== undefined ? { 'Content-Type': 'application/json' } : {}),
        ...headers,
      },
      ...(json !== undefined ? { body: JSON.stringify(json) } : {}),
    });

    const rawText = await response.text();
    let payload = null;
    if (rawText) {
      try {
        payload = JSON.parse(rawText);
      } catch {
        payload = null;
      }
    }

    if (!response.ok) {
      const message =
        payload?.message || `Request failed (${response.status} ${response.statusText || ''})`.trim();
      throw new ApiError(message, response.status);
    }

    if (payload && typeof payload === 'object' && 'data' in payload) {
      return payload;
    }

    throw new ApiError('Unexpected response format from server', response.status);
  } catch (error) {
    if (error instanceof ApiError) throw error;
    if (error?.name === 'AbortError') {
      throw new ApiError('Request timed out. Check your connection and backend URL.', 408);
    }
    throw new ApiError(
      `Unable to reach server at ${API_BASE_URL}. Verify the backend is running and EXPO_PUBLIC_API_URL is set.`,
      0,
    );
  } finally {
    clearTimeout(timeout);
  }
}

/** @returns {Promise<HealthStatus>} */
export async function checkHealth() {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), API_TIMEOUT_MS);

  try {
    const response = await fetch(`${API_BASE_URL}/api/health`, {
      signal: controller.signal,
      headers: { Accept: 'application/json' },
    });
    const payload = await response.json().catch(() => null);
    const db = payload?.data?.database;

    return {
      ok: response.ok && Boolean(db?.connected),
      message: payload?.message || (response.ok ? 'Connected' : 'Database unavailable'),
      latencyMs: typeof db?.latencyMs === 'number' ? db.latencyMs : null,
      uptimeSeconds:
        typeof payload?.data?.uptimeSeconds === 'number' ? payload.data.uptimeSeconds : null,
      environment: payload?.data?.environment || null,
      error: db?.error || (!response.ok ? payload?.message || 'Service unavailable' : null),
    };
  } catch (error) {
    const message =
      error?.name === 'AbortError'
        ? 'Health check timed out'
        : `Cannot reach ${API_BASE_URL}`;
    return {
      ok: false,
      message,
      latencyMs: null,
      uptimeSeconds: null,
      environment: null,
      error: message,
    };
  } finally {
    clearTimeout(timeout);
  }
}

/** @returns {Promise<Chapter[]>} */
export async function getChapters() {
  const payload = await request('/api/chapters');
  return Array.isArray(payload.data) ? payload.data : [];
}

/**
 * @param {string} id
 * @returns {Promise<Chapter>}
 */
export async function getChapterById(id) {
  const payload = await request(`/api/chapters/${encodeURIComponent(id)}`);
  return payload.data;
}

/**
 * @param {number} [limit]
 * @param {number} [offset]
 * @returns {Promise<FocusSession[]>}
 */
export async function getSessions(limit = 20, offset = 0) {
  const payload = await request(`/api/sessions?limit=${limit}&offset=${offset}`);
  return Array.isArray(payload.data) ? payload.data : [];
}

/**
 * @param {{ duration_minutes: number, mode: string, chapter_id?: string | null, notes?: string | null }} input
 * @returns {Promise<FocusSession>}
 */
export async function createSession(input) {
  const payload = await request('/api/sessions', {
    method: 'POST',
    json: input,
  });
  return payload.data;
}

/** @returns {Promise<SessionStats>} */
export async function getSessionStats() {
  const payload = await request('/api/sessions/stats');
  return payload.data;
}

/** @param {string} id */
export async function deleteSession(id) {
  const payload = await request(`/api/sessions/${encodeURIComponent(id)}`, {
    method: 'DELETE',
  });
  return payload.data;
}

/** @returns {Promise<Ritual[]>} */
export async function getRituals() {
  const payload = await request('/api/rituals');
  return Array.isArray(payload.data) ? payload.data : [];
}

/**
 * @param {{ title: string, japanese_title?: string | null, description?: string | null, category: string, target_daily_minutes: number }} input
 * @returns {Promise<Ritual>}
 */
export async function createRitual(input) {
  const payload = await request('/api/rituals', {
    method: 'POST',
    json: input,
  });
  return payload.data;
}

/**
 * @param {string} id
 * @param {{ duration_minutes: number, notes?: string | null }} input
 */
export async function logRitual(id, input) {
  const payload = await request(`/api/rituals/${encodeURIComponent(id)}/log`, {
    method: 'POST',
    json: input,
  });
  return payload.data;
}

/** @param {string} id */
export async function unlogRitual(id) {
  const payload = await request(`/api/rituals/${encodeURIComponent(id)}/log`, {
    method: 'DELETE',
  });
  return payload.data;
}

/** @param {string} id */
export async function deleteRitual(id) {
  const payload = await request(`/api/rituals/${encodeURIComponent(id)}`, {
    method: 'DELETE',
  });
  return payload.data;
}
