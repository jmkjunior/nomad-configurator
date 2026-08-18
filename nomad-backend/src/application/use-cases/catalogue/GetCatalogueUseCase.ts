import { injectable, inject } from 'tsyringe';
import { IProductRepository } from '../../../domain/repositories/IProductRepository';
import { CatalogueResponseDTO } from '../../dto/CatalogueResponseDTO';

@injectable()
export class GetCatalogueUseCase {
  constructor(
    @inject('IProductRepository') private productRepo: IProductRepository
  ) {}

  async execute(): Promise<CatalogueResponseDTO> {
    const categories = await this.productRepo.findAll();

    return {
      categories: categories.map((cat) => ({
        id: cat.id,
        name: cat.name,
        icon: cat.icon,
        subs: cat.subs.map((sub) => ({
          name: sub.name,
          items: sub.products.map((p) => p.name),
        })),
      })),
    };
  }
}