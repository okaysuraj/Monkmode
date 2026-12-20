import { RITUAL_CATEGORIES, SESSION_MODES } from '../config';

const MODE_LABELS = Object.fromEntries(SESSION_MODES.map((m) => [m.id, m.label]));
const CATEGORY_LABELS = Object.fromEntries(RITUAL_CATEGORIES.map((c) => [c.id, c.label]));

/** @param {string} mode */
export function getModeLabel(mode) {
  return MODE_LABELS[mode] || mode;
}

/** @param {string} category */
export function getCategoryLabel(category) {
  return CATEGORY_LABELS[category] || category;
}

/** @param {number} totalSeconds */
export function formatClock(totalSeconds) {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const hours = Math.floor(safe / 3600);
  const minutes = Math.floor((safe % 3600) / 60);
  const seconds = safe % 60;
  const mm = String(minutes).padStart(2, '0');
  const ss = String(seconds).padStart(2, '0');
  if (hours > 0) {
    return `${String(hours).padStart(2, '0')}:${mm}:${ss}`;
  }
  return `${mm}:${ss}`;
}

/** @param {number | string | null | undefined} minutesValue */
export function formatMinutes(minutesValue) {
  const minutes = Number(minutesValue) || 0;
  if (minutes < 60) {
    return `${Math.round(minutes)}m`;
  }
  const hours = Math.floor(minutes / 60);
  const remainder = Math.round(minutes % 60);
  return remainder > 0 ? `${hours}h ${remainder}m` : `${hours}h`;
}

/** @param {string | null | undefined} isoDate */
export function formatSessionTimestamp(isoDate) {
  if (!isoDate) return '';
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) return '';

  const now = new Date();
  const isToday = date.toDateString() === now.toDateString();

  const yesterday = new Date(now);
  yesterday.setDate(now.getDate() - 1);
  const isYesterday = date.toDateString() === yesterday.toDateString();

  const timeLabel = date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  if (isToday) return `Today · ${timeLabel}`;
  if (isYesterday) return `Yesterday · ${timeLabel}`;

  const dateLabel = date.toLocaleDateString([], { month: 'short', day: 'numeric' });
  return `${dateLabel} · ${timeLabel}`;
}
