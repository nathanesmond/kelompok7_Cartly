// Bentuk data keranjang dan total dari API; totalItems menghitung jumlah seluruh barang, bukan banyaknya jenis produk.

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
