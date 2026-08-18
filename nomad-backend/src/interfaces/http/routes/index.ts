import { Router } from 'express';
import { CatalogueController } from '../controllers/CatalogueController';
import authRoutes from './auth.routes';

const router = Router();
const catalogueController = new CatalogueController();

router.use('/auth', authRoutes);

router.get('/catalogue', catalogueController.getCatalogue.bind(catalogueController));

router.get('/health', (req, res) => {
  res.json({ status: 'OK', timestamp: new Date().toISOString() });
});

export default router;