import 'reflect-metadata';
import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { config } from '../infrastructure/config';
import { logger } from '../infrastructure/logger';
import routes from '../interfaces/http/routes';
import { errorHandler } from '../interfaces/http/middlewares/errorHandler';

// Charger le container
import '../infrastructure/di/container';

dotenv.config();

const app = express();
const PORT = config.PORT || 5001;

app.use(cors({
  origin: 'http://localhost:3000',
  credentials: true,
}));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

app.use('/api', routes);
app.use(errorHandler);

// Gestion des erreurs non capturées
process.on('uncaughtException', (err) => {
  console.error('❌ Uncaught Exception:', err);
  process.exit(1);
});

process.on('unhandledRejection', (reason, promise) => {
  console.error('❌ Unhandled Rejection:', reason);
  process.exit(1);
});

const server = app.listen(PORT, () => {
  console.log(`🚀 Serveur NOMAD lancé sur http://localhost:${PORT}`);
  console.log(`📡 API disponible sur http://localhost:${PORT}/api`);
});

server.on('error', (err) => {
  console.error('❌ Erreur serveur :', err);
  process.exit(1);
});

// Pour garder le processus en vie (si jamais il se termine)
console.log('✅ Serveur initialisé, en attente...');