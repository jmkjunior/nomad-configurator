import { Router, Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';
import { authMiddleware } from '../middleware/auth.middleware';

const router = Router();
const prisma = new PrismaClient();

// ============================================================================
// ORDERS ROUTES
// ============================================================================

// POST /api/orders — Créer une commande
router.post('/', authMiddleware, async (req: Request, res: Response) => {
  try {
    const userId = (req as any).userId;
    const { items, currency = 'XOF', shippingAddress, notes } = req.body;

    if (!items?.length) return res.status(400).json({ error: 'Aucun article' });

    // Calcul total
    let totalAmount = 0;
    const orderItems = [];

    for (const item of items) {
      const product = await prisma.product.findUnique({ where: { id: item.productId } });
      if (!product) return res.status(404).json({ error: `Produit ${item.productId} introuvable` });

      const technique = item.techniqueId
        ? await prisma.technique.findUnique({ where: { id: item.techniqueId } })
        : null;

      const unitPrice = technique ? technique.price : 5000; // 50 XOF par défaut
      totalAmount += unitPrice * (item.quantity || 1);

      orderItems.push({
        productId: item.productId,
        configurationId: item.configurationId || null,
        quantity: item.quantity || 1,
        unitPrice,
        currency,
      });
    }

    const order = await prisma.order.create({
      data: {
        userId,
        currency,
        totalAmount,
        shippingAddress: shippingAddress || null,
        notes: notes || null,
        paymentMethod: 'pending',
        items: { create: orderItems },
      },
      include: {
        items: { include: { product: true, configuration: true } },
        user: { select: { id: true, name: true, email: true } },
      },
    });

    res.status(201).json(order);
  } catch (err: any) {
    console.error('Create order error:', err);
    res.status(500).json({ error: err.message });
  }
});

// GET /api/orders — Mes commandes
router.get('/', authMiddleware, async (req: Request, res: Response) => {
  try {
    const userId = (req as any).userId;
    const { page = 1, limit = 10, status } = req.query;

    const where: any = { userId };
    if (status) where.status = status;

    const [orders, total] = await Promise.all([
      prisma.order.findMany({
        where,
        include: {
          items: { include: { product: true } },
        },
        orderBy: { createdAt: 'desc' },
        skip: (Number(page) - 1) * Number(limit),
        take: Number(limit),
      }),
      prisma.order.count({ where }),
    ]);

    res.json({ orders, total, page: Number(page), pages: Math.ceil(total / Number(limit)) });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/orders/:id — Détail d'une commande
router.get('/:id', authMiddleware, async (req: Request, res: Response) => {
  try {
    const userId = (req as any).userId;
    const order = await prisma.order.findFirst({
      where: { id: req.params.id, userId },
      include: {
        items: {
          include: {
            product: { include: { subCategory: { include: { category: true } } } },
            configuration: true,
          },
        },
        user: { select: { id: true, name: true, email: true, country: true } },
      },
    });

    if (!order) return res.status(404).json({ error: 'Commande introuvable' });
    res.json(order);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// PATCH /api/orders/:id/cancel — Annuler
router.patch('/:id/cancel', authMiddleware, async (req: Request, res: Response) => {
  try {
    const userId = (req as any).userId;
    const order = await prisma.order.findFirst({ where: { id: req.params.id, userId } });

    if (!order) return res.status(404).json({ error: 'Commande introuvable' });
    if (!['PENDING'].includes(order.status)) {
      return res.status(400).json({ error: 'Impossible d\'annuler une commande déjà payée' });
    }

    const updated = await prisma.order.update({
      where: { id: req.params.id },
      data: { status: 'CANCELLED' },
    });

    res.json(updated);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// ── ADMIN ────────────────────────────────────────────────────────────────────

// GET /api/orders/admin/all — Toutes les commandes (admin)
router.get('/admin/all', authMiddleware, async (req: Request, res: Response) => {
  try {
    const role = (req as any).userRole;
    if (role !== 'ADMIN') return res.status(403).json({ error: 'Accès refusé' });

    const { page = 1, limit = 20, status } = req.query;
    const where: any = {};
    if (status) where.status = status;

    const [orders, total] = await Promise.all([
      prisma.order.findMany({
        where,
        include: {
          user: { select: { id: true, name: true, email: true, country: true } },
          items: { include: { product: true } },
        },
        orderBy: { createdAt: 'desc' },
        skip: (Number(page) - 1) * Number(limit),
        take: Number(limit),
      }),
      prisma.order.count({ where }),
    ]);

    res.json({ orders, total, page: Number(page), pages: Math.ceil(total / Number(limit)) });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// PATCH /api/orders/admin/:id/status — Changer statut (admin)
router.patch('/admin/:id/status', authMiddleware, async (req: Request, res: Response) => {
  try {
    const role = (req as any).userRole;
    if (role !== 'ADMIN') return res.status(403).json({ error: 'Accès refusé' });

    const { status } = req.body;
    const validStatuses = ['PENDING', 'PAID', 'PROCESSING', 'SHIPPED', 'DELIVERED', 'CANCELLED'];
    if (!validStatuses.includes(status)) return res.status(400).json({ error: 'Statut invalide' });

    const order = await prisma.order.update({
      where: { id: req.params.id },
      data: { status },
      include: { user: true },
    });

    // Email si expédié
    if (status === 'SHIPPED') await sendShippingEmail(order);

    res.json(order);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

async function sendShippingEmail(order: any) {
  try {
    const { Resend } = await import('resend');
    const resend = new Resend(process.env.RESEND_API_KEY);
    await resend.emails.send({
      from: 'NOMAD <noreply@nomad-sport.com>',
      to: order.user.email,
      subject: `📦 Votre commande NOMAD est expédiée !`,
      html: `
        <div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;background:#0a0a0a;color:#fff;padding:32px;border-radius:12px">
          <h1 style="color:#d4af37">Commande expédiée 📦</h1>
          <p>Bonjour ${order.user.name},</p>
          <p>Votre commande <b>#${order.id.slice(0, 8)}</b> est en route !</p>
          <p style="color:#888;font-size:12px">— L'équipe NOMAD</p>
        </div>
      `,
    });
  } catch (err) {
    console.error('Shipping email error:', err);
  }
}

export default router;
