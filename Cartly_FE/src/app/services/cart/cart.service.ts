import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { AddCartItemRequest, Cart, UpdateCartItemRequest } from '../../models/cart.model';

@Injectable({
  providedIn: 'root'
})
export class CartService {
  private http = inject(HttpClient);

  private apiUrl = 'https://localhost:7140/api/cart';

  getCart(): Observable<Cart> {
    return this.http.get<Cart>(this.apiUrl);
  }

  addItem(request: AddCartItemRequest): Observable<Cart>{
    return this.http.post<Cart>(this.apiUrl, request);
  }

  updateQuantity(
    cartItemId: number,
    request: UpdateCartItemRequest
  ): Observable<Cart>{
    return this.http.put<Cart>(
      `${this.apiUrl}/${cartItemId}`, request
    );
  }

  removeItem(cartItemId: number): Observable<Boolean>{
    return this.http.delete<boolean>(
      `${this.apiUrl}/${cartItemId}`
    )
  }
  constructor() { }
}
