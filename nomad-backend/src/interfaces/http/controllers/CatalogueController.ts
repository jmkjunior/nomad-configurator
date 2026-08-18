import { Request, Response } from 'express';
import { container } from '../../../infrastructure/di/container';
import { GetCatalogueUseCase } from '../../../application/use-cases/catalogue/GetCatalogueUseCase';
import { logger } from '../../../infrastructure/logger';

export class CatalogueController {
  async getCatalogue(req: Request, res: Response) {
    try {
      const useCase = container.resolve(GetCatalogueUseCase);
      const data = await useCase.execute();
      
      res.json({
        success: true,
        data,
      });
    } catch (error) {
      logger.error('Erreur catalogue', error);
      res.status(500).json({
        success: false,
        message: 'Erreur interne du serveur',
      });
    }
  }
}