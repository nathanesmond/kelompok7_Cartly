// TypeScript API shapes for cart items and server-calculated totals; totalItems counts quantities, not distinct product rows.

import { Membership } from './user.model';

export interface CartItem {
  cartItemId: number;
  productId: number;
  productName: string;
  price: number;
  image: string;
  quantity: number;
  subtotal: number;
  stock: number;
  status: boolean;
}

export interface Cart {
  cartId: number;
  items: CartItem[];
  totalItems: number;
  totalPrice: number;
  membership: Membership;
  discount: number;
  totalAmount: number;
}

export interface AddCartItemRequest {
  productId: number;
  quantity: number;
}
