import { Router, Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import crypto from 'crypto';
import { sendWelcomeEmail, sendPasswordResetEmail } from '../../../infrastructure/services/email.service';


const router = Router();
const prisma = new PrismaClient();

// ── Générer un JWT ────────────────────────────────────────────────────────────
function generateToken(user: { id: string; role: string }) {
  return jwt.sign(
    { userId: user.id, role: user.role },
    process.env.JWT_SECRET!,
    { expiresIn: '7d' }
  );
}

// ============================================================================
// POST /api/auth/register
// ============================================================================
router.post('/register', async (req: Request, res: Response) => {
  try {
    const { name, email, password, country = 'CI' } = req.body;

    if (!name || !email || !password)
      return res.status(400).json({ error: 'Nom, email et mot de passe requis' });

    if (password.length < 6)
      return res.status(400).json({ error: 'Mot de passe trop court (6 caractères min)' });

    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) return res.status(409).json({ error: 'Email déjà utilisé' });

    const euroZone = ['FR', 'DE', 'ES', 'IT', 'BE', 'NL', 'PT', 'LU'];
    const currency = euroZone.includes(country.toUpperCase()) ? 'EUR' : 'XOF';

    const user = await prisma.user.create({
      data: {
        name,
        email: email.toLowerCase().trim(),
        passwordHash: await bcrypt.hash(password, 12),
        country: country.toUpperCase(),
        currency,
        role: 'USER',
      },
    });

    const token = generateToken(user);

    // Email de bienvenue (non bloquant)
    sendWelcomeEmail({ email: user.email, name: user.name }).catch(console.error);

    res.status(201).json({
      token,
      user: { id: user.id, name: user.name, email: user.email, role: user.role, country: user.country, currency: user.currency },
    });
  } catch (err: any) {
    console.error('Register error:', err);
    res.status(500).json({ error: err.message });
  }
});

// ============================================================================
// POST /api/auth/login
// ============================================================================
router.post('/login', async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body;

    if (!email || !password)
      return res.status(400).json({ error: 'Email et mot de passe requis' });

    const user = await prisma.user.findUnique({ where: { email: email.toLowerCase().trim() } });
    if (!user) return res.status(401).json({ error: 'Email ou mot de passe incorrect' });

    const valid = await bcrypt.compare(password, user.passwordHash);
    if (!valid) return res.status(401).json({ error: 'Email ou mot de passe incorrect' });

    const token = generateToken(user);

    res.json({
      token,
      user: { id: user.id, name: user.name, email: user.email, role: user.role, country: user.country, currency: user.currency },
    });
  } catch (err: any) {
    console.error('Login error:', err);
    res.status(500).json({ error: err.message });
  }
});

// ============================================================================
// POST /api/auth/forgot-password
// ============================================================================
router.post('/forgot-password', async (req: Request, res: Response) => {
  try {
    const { email } = req.body;
    if (!email) return res.status(400).json({ error: 'Email requis' });

    const user = await prisma.user.findUnique({ where: { email: email.toLowerCase().trim() } });

    // Toujours répondre OK même si l'email n'existe pas (sécurité)
    if (!user) return res.json({ message: 'Si cet email existe, un lien a été envoyé' });

    const resetToken = crypto.randomBytes(32).toString('hex');
    const resetExpiry = new Date(Date.now() + 60 * 60 * 1000); // 1 heure

    // Stocker le token hashé en DB
    await prisma.user.update({
      where: { id: user.id },
      data: {
        // @ts-ignore — ajoute ces champs au schema si besoin
        resetToken: crypto.createHash('sha256').update(resetToken).digest('hex'),
        resetTokenExpiry: resetExpiry,
      },
    });

    await sendPasswordResetEmail({ email: user.email, name: user.name }, resetToken);

    res.json({ message: 'Si cet email existe, un lien a été envoyé' });
  } catch (err: any) {
    console.error('Forgot password error:', err);
    res.status(500).json({ error: err.message });
  }
});

// ============================================================================
// POST /api/auth/reset-password
// ============================================================================
router.post('/reset-password', async (req: Request, res: Response) => {
  try {
    const { token, password } = req.body;
    if (!token || !password) return res.status(400).json({ error: 'Token et mot de passe requis' });
    if (password.length < 6) return res.status(400).json({ error: 'Mot de passe trop court' });

    const hashedToken = crypto.createHash('sha256').update(token).digest('hex');

    const user = await prisma.user.findFirst({
      where: {
        // @ts-ignore
        resetToken: hashedToken,
        // @ts-ignore
        resetTokenExpiry: { gt: new Date() },
      },
    });

    if (!user) return res.status(400).json({ error: 'Lien invalide ou expiré' });

    await prisma.user.update({
      where: { id: user.id },
      data: {
        passwordHash: await bcrypt.hash(password, 12),
        // @ts-ignore
        resetToken: null,
        // @ts-ignore
        resetTokenExpiry: null,
      },
    });

    res.json({ message: 'Mot de passe réinitialisé avec succès' });
  } catch (err: any) {
    console.error('Reset password error:', err);
    res.status(500).json({ error: err.message });
  }
});

// ============================================================================
// GET /api/auth/me — Profil utilisateur connecté
// ============================================================================
router.get('/me', async (req: Request, res: Response) => {
  try {
    const auth = req.headers.authorization;
    if (!auth?.startsWith('Bearer ')) return res.status(401).json({ error: 'Non authentifié' });

    const token = auth.split(' ')[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET!) as any;

    const user = await prisma.user.findUnique({
      where: { id: decoded.userId },
      select: { id: true, name: true, email: true, role: true, country: true, currency: true, createdAt: true },
    });

    if (!user) return res.status(404).json({ error: 'Utilisateur introuvable' });
    res.json(user);
  } catch (err: any) {
    res.status(401).json({ error: 'Token invalide' });
  }
});

export default router;
