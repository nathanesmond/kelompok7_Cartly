// Data riwayat bersama untuk pembeli/penjual; response penjual dapat tidak menyertakan diskon pembeli dan ID pembayaran.


export interface OrderHistoryItem {
    orderItemId: number;
    orderId: number;
    productId: number;
    productName: string;
    sellerName: string;
    image: string;
    price: number;
    quantity: number;
    subTotal: number;
}

export interface OrderHistory {
    orderId: number;
    orderNumber: number;
    paymentId: number | null;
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

export interface OrderFilters {
    keyword?: string;
    categoryId?: number;
    status?: string;
    startDate?: string;
    endDate?: string;
}
