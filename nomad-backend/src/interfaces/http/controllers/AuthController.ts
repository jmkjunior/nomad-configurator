import { Request, Response } from 'express';
import { container } from '../../../infrastructure/di/container';
import { RegisterUseCase } from '../../../application/use-cases/auth/RegisterUseCase';
import { LoginUseCase } from '../../../application/use-cases/auth/LoginUseCase';
import { RegisterSchema, LoginSchema } from '../validators/AuthValidator';
import { logger } from '../../../infrastructure/logger';

export class AuthController {
  async register(req: Request, res: Response) {
    try {
      const validatedData = RegisterSchema.parse(req.body);
      const useCase = container.resolve(RegisterUseCase);
      const result = await useCase.execute(validatedData);
      res.status(201).json({ success: true, data: result });
    } catch (error: any) {
      logger.error('Erreur lors de l\'inscription', error);
      if (error.name === 'ZodError') {
        return res.status(400).json({ success: false, errors: error.errors });
      }
      if (error.message === 'User already exists') {
        return res.status(409).json({ success: false, message: error.message });
      }
      res.status(500).json({ success: false, message: 'Erreur interne du serveur' });
    }
  }

  async login(req: Request, res: Response) {
    try {
      const validatedData = LoginSchema.parse(req.body);
      const useCase = container.resolve(LoginUseCase);
      const result = await useCase.execute(validatedData);
      res.status(200).json({ success: true, data: result });
    } catch (error: any) {
      console.error('🔴 Erreur complète :', error);
      if (error.name === 'ZodError') {
        return res.status(400).json({ success: false, errors: error.errors });
      }
      if (error.message === 'Invalid credentials') {
        return res.status(401).json({ success: false, message: error.message });
      }
      res.status(500).json({ success: false, message: 'Erreur interne du serveur' });
    }
  }
}