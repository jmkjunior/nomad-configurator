import 'reflect-metadata';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import { json, raw } from 'express';

// Routes
import authRoutes from '../routes/auth.routes';
import catalogueRoutes from '../routes/catalogue.routes';
import paymentRoutes from '../routes/payment.routes';
import orderRoutes from '../routes/order.routes';
import uploadRoutes from '../routes/upload.routes';

const app = express();
const PORT = process.env.PORT || 5001;

// ── Sécurité ──────────────────────────────────────────────────────────────────
app.use(helmet({
  crossOriginResourcePolicy: { policy: 'cross-origin' },
}));

app.use(cors({
  origin: [
    process.env.FRONTEND_URL || 'http://localhost:3000',
    'https://nomad-sport.vercel.app',
  ],
  credentials: true,
}));

// Rate limiting global
app.use(rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 200,
  message: { error: 'Trop de requêtes, réessayez dans 15 minutes' },
}));

// Rate limiting strict pour l'auth
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  message: { error: 'Trop de tentatives de connexion' },
});

// ── Body parsers ───────────────────────────────────────────────────────────────
// Webhook Stripe nécessite le body brut
app.use('/api/payment/stripe/webhook', raw({ type: 'application/json' }));
app.use(json({ limit: '10mb' }));

// ── Routes ────────────────────────────────────────────────────────────────────
app.use('/api/auth', authLimiter, authRoutes);
app.use('/api/catalogue', catalogueRoutes);
app.use('/api/configurations', catalogueRoutes);
app.use('/api/techniques', catalogueRoutes);
app.use('/api/payment', paymentRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/upload', uploadRoutes);

// Health check
app.get('/health', (_, res) => res.json({
  status: 'ok',
  env: process.env.NODE_ENV,
  timestamp: new Date().toISOString(),
}));

// ── Error handler global ───────────────────────────────────────────────────────
app.use((err: any, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  console.error('❌ Error:', err);
  res.status(err.status || 500).json({ error: err.message || 'Erreur serveur' });
});

// ── Démarrage ─────────────────────────────────────────────────────────────────
app.listen(PORT, () => {
  console.log(`[INFO] 🚀 Serveur NOMAD lancé sur http://localhost:${PORT}`);
  console.log(`[INFO] 📡 API disponible sur http://localhost:${PORT}/api`);
  console.log(`[INFO] 🌍 ENV: ${process.env.NODE_ENV || 'development'}`);
});

export default app;
