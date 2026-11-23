// Category display data and catalog filter selections serialized by ProductService.

export interface Category {
    categoryId: number;
    name: string;
}

export interface ProductFilters {
  categoryIds: number[];
  maxPrice: number;
  inStock: boolean;
  madeToOrder: boolean;
}