export interface ProductEntity {
  id: string;
  name: string;
}

export interface SubCategoryEntity {
  id: string;
  name: string;
  products: ProductEntity[];
}

export interface CategoryEntity {
  id: string;
  name: string;
  icon?: string | null;
  subs: SubCategoryEntity[];
}