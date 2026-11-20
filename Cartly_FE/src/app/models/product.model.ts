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

export interface ProductCreateRequest {
    categoryId: number;
    name: string;
    description: string;
    price: number;
    weight: number;
    stock: number;
    image: string;
}