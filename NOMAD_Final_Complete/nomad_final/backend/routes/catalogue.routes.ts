import { Router, Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';
import { authMiddleware } from '../middleware/auth.middleware';

const router = Router();
const prisma = new PrismaClient();

// ============================================================================
// CATALOGUE
// ============================================================================

// GET /api/catalogue
router.get('/', async (_req: Request, res: Response) => {
  try {
    const categories = await prisma.category.findMany({
      include: {
        subs: {
          include: {
            products: {
              select: { id: true, name: true },
              orderBy: { name: 'asc' },
            },
          },
          orderBy: { name: 'asc' },
        },
      },
      orderBy: { name: 'asc' },
    });

    // Formater comme catalogueData.js actuel
    const formatted = categories.map(cat => ({
      id: cat.id,
      name: cat.name,
      icon: cat.icon,
      subcategories: cat.subs.map(sub => ({
        id: sub.id,
        name: sub.name,
        products: sub.products.map(p => ({ id: p.id, name: p.name })),
      })),
    }));

    res.json(formatted);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/catalogue/products/:id
router.get('/products/:id', async (req: Request, res: Response) => {
  try {
    const product = await prisma.product.findUnique({
      where: { id: req.params.id },
      include: { subCategory: { include: { category: true } } },
    });
    if (!product) return res.status(404).json({ error: 'Produit introuvable' });
    res.json(product);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/catalogue/search?q=hoodie
router.get('/search', async (req: Request, res: Response) => {
  try {
    const q = (req.query.q as string || '').trim();
    if (!q) return res.json([]);

    const products = await prisma.product.findMany({
      where: { name: { contains: q, mode: 'insensitive' } },
      include: { subCategory: { include: { category: true } } },
      take: 20,
    });
    res.json(products);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/techniques
router.get('/techniques', async (_req: Request, res: Response) => {
  try {
    const techniques = await prisma.technique.findMany({ orderBy: { name: 'asc' } });
    res.json(techniques);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// ============================================================================
// CONFIGURATIONS
// ============================================================================

// POST /api/configurations
router.post('/configurations', authMiddleware, async (req: Request, res: Response) => {
  try {
    const userId = (req as any).userId;
    const { productId, techniqueId, color, customImageUrl, positionX, positionY, logoSize, textLayers } = req.body;

    if (!productId || !techniqueId || !color)
      return res.status(400).json({ error: 'productId, techniqueId et color requis' });

    const config = await prisma.configuration.create({
      data: {
        userId, productId, techniqueId, color,
        customImageUrl: customImageUrl || null,
        positionX: positionX ?? 0,
        positionY: positionY ?? 0,
        logoSize: logoSize ?? 0.55,
        textLayers: textLayers || [],
      },
      include: { product: true, technique: true },
    });

    res.status(201).json(config);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/configurations — Mes configs
router.get('/configurations', authMiddleware, async (req: Request, res: Response) => {
  try {
    const userId = (req as any).userId;
    const configs = await prisma.configuration.findMany({
      where: { userId },
      include: { product: true, technique: true },
      orderBy: { createdAt: 'desc' },
      take: 50,
    });
    res.json(configs);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/configurations/:id
router.get('/configurations/:id', authMiddleware, async (req: Request, res: Response) => {
  try {
    const userId = (req as any).userId;
    const config = await prisma.configuration.findFirst({
      where: { id: req.params.id, userId },
      include: { product: true, technique: true },
    });
    if (!config) return res.status(404).json({ error: 'Configuration introuvable' });
    res.json(config);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// PUT /api/configurations/:id
router.put('/configurations/:id', authMiddleware, async (req: Request, res: Response) => {
  try {
    const userId = (req as any).userId;
    const existing = await prisma.configuration.findFirst({ where: { id: req.params.id, userId } });
    if (!existing) return res.status(404).json({ error: 'Configuration introuvable' });

    const { techniqueId, color, customImageUrl, positionX, positionY, logoSize, textLayers } = req.body;

    const updated = await prisma.configuration.update({
      where: { id: req.params.id },
      data: {
        ...(techniqueId && { techniqueId }),
        ...(color && { color }),
        customImageUrl: customImageUrl ?? existing.customImageUrl,
        positionX: positionX ?? existing.positionX,
        positionY: positionY ?? existing.positionY,
        logoSize: logoSize ?? existing.logoSize,
        textLayers: textLayers ?? existing.textLayers,
      },
      include: { product: true, technique: true },
    });

    res.json(updated);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// DELETE /api/configurations/:id
router.delete('/configurations/:id', authMiddleware, async (req: Request, res: Response) => {
  try {
    const userId = (req as any).userId;
    const existing = await prisma.configuration.findFirst({ where: { id: req.params.id, userId } });
    if (!existing) return res.status(404).json({ error: 'Configuration introuvable' });

    await prisma.configuration.delete({ where: { id: req.params.id } });
    res.json({ message: 'Configuration supprimée' });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

export { router as catalogueRouter };
export { router as configurationRouter };
export default router;
