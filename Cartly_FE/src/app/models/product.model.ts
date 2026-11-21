export interface Product {
    productId: number;
    categoryId: number;
    userId: number;
    name: string;
    description: string;
    price: number;
    weight: number;
    stock: number;
    image: string;
    status: boolean;
    createdAt: string;
}

export interface ProductQuery {
  search: string;
  sort: string;
  categoryIds: number[];
  maxPrice: number | null;
  inStock: boolean;
  madeToOrder: boolean;
}

export interface ProductCreateRequest {
    categoryId: number;
    name: string;
    description: string;
    price: number;
    weight: number;
    stock: number;
    image: string;
}

export interface ProductUpdateRequest {
    name: string;
    description: string;
    price: number;
    weight: number;
    stock: number;
    status: boolean;
    image: string;
}