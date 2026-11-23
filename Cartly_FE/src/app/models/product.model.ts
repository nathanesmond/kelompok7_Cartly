// Product response and seller request shapes. Seller ownership is assigned/checked by the backend.

export interface Product {
    productId: number;
    categoryId: number;
    userId: number;
    name: string;
    sellerName: string;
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

export interface ProductUpdateRequest {
    name: string;
    description: string;
    price: number;
    weight: number;
    stock: number;
    status: boolean;
    image: string;
}