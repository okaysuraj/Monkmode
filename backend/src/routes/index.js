import { Router } from 'express';
import { getAllChapters, getChapterById } from '../controllers/chapters.controller.js';
import {
  getSessions,
  createSession,
  getSessionStats,
  deleteSession,
} from '../controllers/sessions.controller.js';
import {
  getAllRituals,
  createRitual,
  logRitual,
  unlogRitual,
  deleteRitual,
} from '../controllers/rituals.controller.js';
import { checkDbConnection } from '../config/db.js';
import { successResponse } from '../utils/apiResponse.js';

const router = Router();

// Base API info
router.get('/', (req, res) => {
  return successResponse(
    res,
    {
      name: 'Monkmode API',
      version: '1.0.0',
      endpoints: {
        health: '/api/health',
        chapters: '/api/chapters',
        sessions: '/api/sessions',
        sessionStats: '/api/sessions/stats',
        rituals: '/api/rituals',
      },
    },
    'Monkmode backend API service is operational',
  );
});

// Health check with Neon PostgreSQL connectivity status
router.get('/health', async (req, res) => {
  const dbStatus = await checkDbConnection();
  const uptime = process.uptime();

  const healthData = {
    uptimeSeconds: Math.floor(uptime),
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV || 'development',
    database: {
      connected: dbStatus.ok,
      latencyMs: dbStatus.latencyMs,
      error: dbStatus.error || null,
    },
  };

  // Render receives 503 when the database is unavailable.
  const statusCode = dbStatus.ok ? 200 : 503;
  return res.status(statusCode).json({
    success: dbStatus.ok,
    message: dbStatus.ok ? 'System is healthy' : 'Database connection error',
    data: healthData,
  });
});

// Express 5 automatically forwards rejected async route handlers to error middleware.
router.get('/chapters', getAllChapters);
router.get('/chapters/:id', getChapterById);

router.get('/sessions/stats', getSessionStats);
router.get('/sessions', getSessions);
router.post('/sessions', createSession);
router.delete('/sessions/:id', deleteSession);

router.get('/rituals', getAllRituals);
router.post('/rituals', createRitual);
router.post('/rituals/:id/log', logRitual);
router.delete('/rituals/:id/log', unlogRitual);
router.delete('/rituals/:id', deleteRitual);

export default router;
