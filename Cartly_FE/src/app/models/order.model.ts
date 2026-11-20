
export interface OrderHistoryItem {
    orderItemId: number;
    orderId: number;
    productId: number;
    productName: string;
    image: string;
    price: number;
    quantity: number;
    subTotal: number;
}

export interface OrderHistory {
    orderId: number;
    orderNumber: number;
    orderDate: string;

    status: string;
    paymentStatus: string | null;
    paymentMethod: string | null;

    subTotal: number;
    discount: number | null;
    total: number;

    items: OrderHistoryItem[];
}

export type OrdersMode = 'buyer' | 'seller';
