import express from 'express';
import cors from 'cors';
import apiRouter from './routes/index.js';
import { notFoundHandler, errorHandler } from './middlewares/errorHandler.js';

const app = express();
app.disable('x-powered-by');

const rawOrigins = (process.env.CORS_ORIGIN || '*').trim();
const allowAllOrigins = rawOrigins === '*' || rawOrigins.length === 0;
const allowedOrigins = allowAllOrigins
  ? []
  : rawOrigins
      .split(',')
      .map((origin) => origin.trim())
      .filter(Boolean);

app.use(
  cors({
    origin(origin, callback) {
      // Allow native mobile clients, curl, and health probes without an Origin header.
      if (!origin || allowAllOrigins || allowedOrigins.includes(origin)) {
        callback(null, true);
        return;
      }
      const error = new Error(`Origin ${origin} is not allowed by CORS`);
      error.statusCode = 403;
      callback(error);
    },
    // Wildcard origins cannot be combined with credentialed CORS responses in browsers.
    credentials: !allowAllOrigins,
  }),
);

app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true, limit: '1mb' }));

app.get('/', (req, res) => {
  res.json({
    name: 'Monkmode Backend API',
    status: 'online',
    docs: '/api',
  });
});

app.use('/api', apiRouter);

app.use(notFoundHandler);
app.use(errorHandler);

export default app;
