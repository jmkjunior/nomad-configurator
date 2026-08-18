import { CategoryEntity } from '../entities/Category';

export interface IProductRepository {
  findAll(): Promise<CategoryEntity[]>;
}