import http from 'http';
import path from 'path';
import { fileURLToPath } from 'url';
import cors from 'cors';
import express from 'express';
import { connectDB, isMongoConnected } from './config/db.js';
import { env, isCloudinaryConfigured } from './config/env.js';
import { getFirebaseAdmin } from './config/firebaseAdmin.js';
import { sanitizeRequest } from './middleware/auth.js';
import { apiRateLimiter } from './middleware/rateLimit.js';
import analyticsRoutes from './routes/analyticsRoutes.js';
import authRoutes from './routes/authRoutes.js';
import contactRoutes from './routes/contactRoutes.js';
import eventRoutes from './routes/eventRoutes.js';
import organizationRoutes from './routes/organizationRoutes.js';
import publicRoutes from './routes/publicRoutes.js';
import uploadRoutes from './routes/uploadRoutes.js';
import { UPLOADS_ROOT } from './services/uploadService.js';
import { dataStore } from './services/dataStore.js';
import { initSocket } from './socket/inaugurationSocket.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const FRONTEND_ROOT = path.resolve(__dirname, '../frontend');

async function startServer() {
  const app = express();
  app.set('trust proxy', 1);

  app.use(
    cors({
      origin: true,
      credentials: true,
    })
  );
  app.use(express.json({ limit: '4mb' }));
  app.use(express.urlencoded({ extended: true }));
  app.use(sanitizeRequest);

  // Serve local fallback uploaded banners & logos
  app.use('/uploads', express.static(UPLOADS_ROOT));

  // Connect MongoDB if configured
  await connectDB();
  await dataStore.ensureSeedData();

  // API Health endpoint
  app.get('/api/health', (req, res) => {
    res.json({
      ok: true,
      mode: env.integratedMode ? 'integrated' : 'standalone-backend',
      database: isMongoConnected() ? 'mongodb' : 'local-store',
      cloudinary: isCloudinaryConfigured(),
      firebaseAdmin: Boolean(getFirebaseAdmin()),
    });
  });

  // Protected & Public API Routes
  app.use('/api', apiRateLimiter);
  app.use('/api/auth', authRoutes);
  app.use('/api/organizations', organizationRoutes);
  app.use('/api/contacts', contactRoutes);
  app.use('/api/events', eventRoutes);
  app.use('/api/upload', uploadRoutes);
  app.use('/api/analytics', analyticsRoutes);
  app.use('/api/public', publicRoutes);

  // JSON error handler for API routes
  app.use('/api', (err, req, res, next) => {
    console.error('[API Error]', err.message);
    res.status(err.status || 500).json({ error: err.message || 'Internal server error' });
  });

  if (!env.integratedMode && env.appUrl) {
    app.get(['/inaugurate/:eventCode', '/presentation/:eventCode'], (req, res) => {
      res.redirect(302, `${env.appUrl}${req.originalUrl}`);
    });
  }

  const httpServer = http.createServer(app);
  initSocket(httpServer);

  if (env.integratedMode) {
    if (env.nodeEnv !== 'production') {
      const { createServer: createViteServer } = await import('vite');
      const vite = await createViteServer({
        configFile: path.resolve(FRONTEND_ROOT, 'vite.config.ts'),
        root: FRONTEND_ROOT,
        server: {
          middlewareMode: true,
          hmr: false,
          watch: null,
        },
        appType: 'spa',
      });
      app.get('/@vite/client', async (req, res, next) => {
        try {
          const result = await vite.transformRequest('/@vite/client');
          if (!result?.code) return next();
          const patched = result.code.replace(
            /const transport = normalizeModuleRunnerTransport\(\(\(\) => \{[\s\S]*?\}\)\(\)\);/,
            'const transport = normalizeModuleRunnerTransport({ connect() {}, disconnect() {}, send() {} });'
          );
          res.setHeader('Content-Type', 'application/javascript');
          res.setHeader('Cache-Control', 'no-cache');
          return res.send(patched);
        } catch (err) {
          return next(err);
        }
      });
      app.use(vite.middlewares);
    } else {
      const distDir = path.resolve(FRONTEND_ROOT, 'dist');
      app.use(express.static(distDir));
      app.get('*', (req, res) => {
        res.sendFile(path.join(distDir, 'index.html'));
      });
    }
  } else {
    app.get('/', (req, res) => {
      res.json({
        ok: true,
        service: 'INAGURA Backend API',
        health: '/api/health',
      });
    });
  }

  httpServer.listen(env.port, '0.0.0.0', () => {
    console.log(
      `[INAGURA] Backend running on http://0.0.0.0:${env.port} (${env.integratedMode ? 'integrated' : 'standalone'} / ${env.nodeEnv})`
    );
  });
}

startServer().catch((err) => {
  console.error('Fatal server startup error:', err);
  process.exit(1);
});
