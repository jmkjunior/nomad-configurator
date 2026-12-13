// ============================================================================
// auth.middleware.ts — Vérification JWT
// Copie dans : nomad-backend/src/main/middleware/auth.middleware.ts
// ============================================================================
import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';

export const authMiddleware = (req: Request, res: Response, next: NextFunction) => {
  const auth = req.headers.authorization;
  if (!auth?.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Token manquant' });
  }

  const token = auth.split(' ')[1];
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET!) as any;
    (req as any).userId = decoded.userId || decoded.id || decoded.sub;
    (req as any).userRole = decoded.role || 'USER';
    next();
  } catch {
    return res.status(401).json({ error: 'Token invalide ou expiré' });
  }
};
