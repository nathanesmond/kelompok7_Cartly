export type PaymentMethod = 'CASH' | 'TRANSFER' | 'E_WALLET';

export interface CheckoutRequest {
  paymentMethod: PaymentMethod;
}

export interface CheckoutItem {
  productId: number;
  productName: string;
  price: number;
  quantity: number;
  subTotal: number;
  image: string;
}

export interface CheckoutResponse {
  orderId: number;
  orderNumber: number;
  orderDate: string;

  membershipTier: string;
  subTotal: number;
  discountRate: number;
  discount: number;
  totalAmount: number;

  orderStatus: string;

  paymentId: number;
  paymentStatus: string;
  paymentMethod: string;

  items: CheckoutItem[];
}
