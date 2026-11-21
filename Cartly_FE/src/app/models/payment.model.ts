export interface PaymentItem {
  productId: number;
  productName: string;
  price: number;
  quantity: number;
  subTotal: number;
}

export interface PaymentDetail {
  paymentId: number;

  orderId: number;
  orderNumber: number;
  orderDate: string;

  membershipTier: string;

  subTotal: number;
  discount: number;
  totalAmount: number;

  orderStatus: string;

  paymentMethod: string;
  paymentAmount: number;
  paymentDate: string | null;
  paymentStatus: string;

  items: PaymentItem[];
}
