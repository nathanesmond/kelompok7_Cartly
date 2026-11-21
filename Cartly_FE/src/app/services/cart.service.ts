import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Cart } from '../models/cart.model';

export interface AddCartItemRequest {
  productId: number;
  quantity: number;
}

@Injectable({ providedIn: 'root' })
export class CartService {
  private http = inject(HttpClient);
  private apiUrl = 'https://localhost:7140/api/cart';

  getCart(): Observable<Cart> {
    return this.http.get<Cart>(this.apiUrl);
  }
  addItem(request: AddCartItemRequest): Observable<unknown> {
    return this.http.post(this.apiUrl, request);
  }
}
