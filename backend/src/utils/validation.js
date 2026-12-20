const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export const ALLOWED_SESSION_MODES = ['deep_work', 'zazen', 'meditation', 'reading'];
export const ALLOWED_RITUAL_CATEGORIES = ['discipline', 'meditation', 'physical', 'craft'];

export function isUuid(value) {
  return typeof value === 'string' && UUID_REGEX.test(value);
}

export function cleanOptionalText(value, maxLength = 500) {
  if (value === undefined || value === null) return null;
  if (typeof value !== 'string') return undefined;
  const trimmed = value.trim();
  if (!trimmed) return null;
  if (trimmed.length > maxLength) return undefined;
  return trimmed;
}
