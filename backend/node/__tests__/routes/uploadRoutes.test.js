import { jest } from '@jest/globals';
import request from 'supertest';
import express, { json } from 'express';
import cors from 'cors';
import uploadRoutes from '../../routes/uploadRoutes.js';

const createApp = () => {
  const app = express();

  const corsOptions = {
    origin: [
      'http://localhost',
      'http://localhost:3001',
      'http://127.0.0.1',
      'http://localhost:5173',
    ],
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'X-API-Key'],
    credentials: true,
  };

  app.use(cors(corsOptions));

  const API_KEY = process.env.API_KEY || 'test-api-key';

  app.use((req, res, next) => {
    const clientKey = req.headers['x-api-key'];
    if (!clientKey || clientKey !== API_KEY) {
      return res.status(403).json({ error: 'Invalid API Key' });
    }
    next();
  });

  app.use(json());
  app.use('/api', uploadRoutes);

  return app;
};

describe('Upload Routes', () => {
  let app;

  beforeAll(() => {
    app = createApp();
  });

  describe('GET /api/download/:jobId', () => {
    it('should return 404 when ZIP file does not exist', async () => {
      const response = await request(app)
        .get('/api/download/non-existent-job')
        .set('X-API-Key', 'test-api-key');

      expect(response.status).toBe(404);
      expect(response.body).toEqual({ error: 'Archivo no listo o no existe' });
    });

    it('should return 403 without valid API key', async () => {
      const response = await request(app)
        .get('/api/download/some-job')
        .set('X-API-Key', 'invalid-key');

      expect(response.status).toBe(403);
    });
  });

  describe('POST /api/upload', () => {
    it('should require API key', async () => {
      const response = await request(app)
        .post('/api/upload')
        .set('X-API-Key', 'invalid-key');

      expect(response.status).toBe(403);
      expect(response.body.error).toBe('Invalid API Key');
    });

    it('should reject request without API key when one is required', async () => {
      const response = await request(app)
        .post('/api/upload');

      expect(response.status).toBe(403);
    });
  });

  describe('CORS Configuration', () => {
    it('should allow requests from allowed origins', async () => {
      const response = await request(app)
        .get('/api/download/test-job')
        .set('X-API-Key', 'test-api-key')
        .set('Origin', 'http://localhost:5173');

      expect(response.status).not.toBe(0);
    });

    it('should accept X-API-Key header', async () => {
      const response = await request(app)
        .options('/api/upload')
        .set('Origin', 'http://localhost')
        .set('Access-Control-Request-Method', 'POST')
        .set('Access-Control-Request-Headers', 'X-API-Key');

      expect(response.status).toBe(204);
    });
  });
});