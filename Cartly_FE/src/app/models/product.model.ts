export interface Product {
    productId: number;
    categoryId: number
    name: string;
    description: string;
    price: number;
    stock: number;
    image: string;
    status: boolean;
    createdAt: string;
}