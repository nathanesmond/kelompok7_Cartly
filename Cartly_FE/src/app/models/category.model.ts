// Data kategori dan pilihan filter katalog yang dikirim oleh ProductService.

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