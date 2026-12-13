import { Router } from 'express';
import authRoutes from './auth.routes';
import catalogueRoutes from './catalogue.routes';
import orderRoutes from './order.routes';
import paymentRoutes from './payment.routes';
import uploadRoutes from './upload.routes';

const router = Router();

router.use('/auth', authRoutes);
router.use('/catalogue', catalogueRoutes);
router.use('/techniques', catalogueRoutes);
router.use('/orders', orderRoutes);
router.use('/payment', paymentRoutes);
router.use('/upload', uploadRoutes);

router.get('/health', (req, res) => {
  res.json({ status: 'OK', timestamp: new Date().toISOString() });
});

export default router;