export interface CatalogueResponseDTO {
  categories: {
    id: string;
    name: string;
    icon?: string | null;
    subs: {
      name: string;
      items: string[];
    }[];
  }[];
}