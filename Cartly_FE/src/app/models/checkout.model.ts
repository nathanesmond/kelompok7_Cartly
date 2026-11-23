// Pilihan metode pembayaran dan bentuk response checkout/pembayaran; nominal dihitung oleh backend.

export type PaymentMethod = 'CREDIT_CARD' | 'CASH' | 'TRANSFER' | 'E_WALLET';

export interface CheckoutResponse {
  orderId: number;
  orderNumber: number;
  orderDate: string;
  paymentId: number;
  membershipTier: string;
  subTotal: number;
  discountRate: number;
  discount: number;
  totalAmount: number;
  orderStatus: string;
  paymentStatus: string;
  paymentMethod: PaymentMethod;
  items: {
    productId: number;
    productName: string;
    sellerName: string;
    price: number;
    quantity: number;
    subTotal: number;
    image: string;
  }[];
}

export interface PaymentResponse {
  message: string;
  success: boolean;
}
