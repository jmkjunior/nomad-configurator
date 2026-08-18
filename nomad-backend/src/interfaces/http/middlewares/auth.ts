import { Request, Response, NextFunction } from 'express';
import { container } from '../../../infrastructure/di/container';
import { IJwtService } from '../../../infrastructure/auth/JwtService';

export const authMiddleware = (req: Request, res: Response, next: NextFunction) => {
  const authHeader = req.headers.authorization;
  if (!authHeader) {
    return res.status(401).json({ success: false, message: 'No token provided' });
  }

  const parts = authHeader.split(' ');
  if (parts.length !== 2) {
    return res.status(401).json({ success: false, message: 'Token error' });
  }

  const [scheme, token] = parts;
  if (!/^Bearer$/i.test(scheme)) {
    return res.status(401).json({ success: false, message: 'Token malformatted' });
  }

  const jwtService = container.resolve<IJwtService>('IJwtService');
  const payload = jwtService.verifyToken(token);
  if (!payload) {
    return res.status(401).json({ success: false, message: 'Token invalid' });
  }

  // Attacher le payload à la requête
  (req as any).user = payload;
  next();
};