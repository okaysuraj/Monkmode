import { query } from '../config/db.js';
import { successResponse, errorResponse } from '../utils/apiResponse.js';
import { ALLOWED_RITUAL_CATEGORIES, cleanOptionalText, isUuid } from '../utils/validation.js';

export const getAllRituals = async (req, res) => {
  const result = await query(`
    SELECT
      r.id,
      r.title,
      r.japanese_title,
      r.description,
      r.category,
      r.target_daily_minutes,
      r.is_active,
      r.created_at,
      CASE WHEN rl.id IS NOT NULL THEN true ELSE false END AS completed_today,
      rl.duration_minutes AS today_minutes,
      rl.notes AS today_notes
    FROM rituals r
    LEFT JOIN ritual_logs rl
      ON r.id = rl.ritual_id AND rl.completed_date = CURRENT_DATE
    WHERE r.is_active = true
    ORDER BY r.created_at ASC
  `);

  return successResponse(res, result.rows, 'Rituals retrieved successfully');
};

export const createRitual = async (req, res) => {
  const body = req.body && typeof req.body === 'object' ? req.body : {};
  const {
    title,
    japanese_title = null,
    description = null,
    category = 'discipline',
    target_daily_minutes = 30,
  } = body;

  if (typeof title !== 'string' || !title.trim() || title.trim().length > 100) {
    return errorResponse(res, 'Title is required and must be up to 100 characters', 400);
  }

  const normalizedJapaneseTitle = cleanOptionalText(japanese_title, 50);
  if (normalizedJapaneseTitle === undefined) {
    return errorResponse(
      res,
      'Field "japanese_title" must be a string up to 50 characters',
      400,
    );
  }

  const normalizedDescription = cleanOptionalText(description, 500);
  if (normalizedDescription === undefined) {
    return errorResponse(res, 'Field "description" must be a string up to 500 characters', 400);
  }

  if (typeof category !== 'string' || !ALLOWED_RITUAL_CATEGORIES.includes(category)) {
    return errorResponse(
      res,
      `Field "category" must be one of: ${ALLOWED_RITUAL_CATEGORIES.join(', ')}`,
      400,
    );
  }

  if (
    !Number.isInteger(target_daily_minutes) ||
    target_daily_minutes <= 0 ||
    target_daily_minutes > 1440
  ) {
    return errorResponse(
      res,
      'Field "target_daily_minutes" must be an integer between 1 and 1440',
      400,
    );
  }

  const result = await query(
    `INSERT INTO rituals (title, japanese_title, description, category, target_daily_minutes)
     VALUES ($1, $2, $3, $4, $5)
     RETURNING id, title, japanese_title, description, category, target_daily_minutes, is_active, created_at`,
    [
      title.trim(),
      normalizedJapaneseTitle,
      normalizedDescription,
      category,
      target_daily_minutes,
    ],
  );

  return successResponse(
    res,
    {
      ...result.rows[0],
      completed_today: false,
      today_minutes: null,
      today_notes: null,
    },
    'Ritual created successfully',
    201,
  );
};

export const logRitual = async (req, res) => {
  const { id } = req.params;
  if (!isUuid(id)) {
    return errorResponse(res, `Ritual id '${id}' is not a valid UUID`, 400);
  }

  const body = req.body && typeof req.body === 'object' ? req.body : {};
  const { duration_minutes = 0, notes = null } = body;

  if (
    !Number.isInteger(duration_minutes) ||
    duration_minutes < 0 ||
    duration_minutes > 1440
  ) {
    return errorResponse(
      res,
      'Field "duration_minutes" must be an integer between 0 and 1440',
      400,
    );
  }

  const normalizedNotes = cleanOptionalText(notes, 500);
  if (normalizedNotes === undefined) {
    return errorResponse(res, 'Field "notes" must be a string up to 500 characters', 400);
  }

  const ritualCheck = await query('SELECT id FROM rituals WHERE id = $1', [id]);
  if (ritualCheck.rows.length === 0) {
    return errorResponse(res, `Ritual '${id}' not found`, 404);
  }

  const result = await query(
    `INSERT INTO ritual_logs (ritual_id, completed_date, duration_minutes, notes)
     VALUES ($1, CURRENT_DATE, $2, $3)
     ON CONFLICT (ritual_id, completed_date)
     DO UPDATE SET
       duration_minutes = EXCLUDED.duration_minutes,
       notes = EXCLUDED.notes
     RETURNING id, ritual_id, completed_date, duration_minutes, notes, created_at`,
    [id, duration_minutes, normalizedNotes],
  );

  return successResponse(res, result.rows[0], 'Ritual logged for today', 200);
};

export const unlogRitual = async (req, res) => {
  const { id } = req.params;
  if (!isUuid(id)) {
    return errorResponse(res, `Ritual id '${id}' is not a valid UUID`, 400);
  }

  const result = await query(
    `DELETE FROM ritual_logs
     WHERE ritual_id = $1 AND completed_date = CURRENT_DATE
     RETURNING id, ritual_id, completed_date`,
    [id],
  );

  if (result.rows.length === 0) {
    return errorResponse(res, `No completion log found today for ritual '${id}'`, 404);
  }

  return successResponse(res, result.rows[0], 'Ritual log removed for today');
};

export const deleteRitual = async (req, res) => {
  const { id } = req.params;
  if (!isUuid(id)) {
    return errorResponse(res, `Ritual id '${id}' is not a valid UUID`, 400);
  }

  const result = await query('DELETE FROM rituals WHERE id = $1 RETURNING id', [id]);

  if (result.rows.length === 0) {
    return errorResponse(res, `Ritual '${id}' not found`, 404);
  }

  return successResponse(res, { id }, 'Ritual deleted successfully');
};
