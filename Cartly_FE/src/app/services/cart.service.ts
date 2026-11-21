import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable, switchMap, tap } from 'rxjs';
import { AddCartItemRequest, Cart } from '../models/cart.model';

@Injectable({ providedIn: 'root' })
export class CartService {
  private http = inject(HttpClient);
  private apiUrl = 'https://localhost:7140/api/cart';
  private countSubject = new BehaviorSubject(0);
  count$ = this.countSubject.asObservable();

  resetCount(): void { this.countSubject.next(0); }

  getCart(): Observable<Cart> {
    return this.http.get<Cart>(this.apiUrl).pipe(
      tap(cart => this.countSubject.next(cart.totalItems))
    );
  }

  addItem(request: AddCartItemRequest): Observable<Cart> {
    return this.http.post<Cart>(this.apiUrl, request).pipe(
      tap(cart => this.countSubject.next(cart.totalItems))
    );
  }

  updateQuantity(cartItemId: number, quantity: number): Observable<Cart> {
    return this.http.put<Cart>(this.apiUrl + '/' + cartItemId, { quantity }).pipe(
      tap(cart => this.countSubject.next(cart.totalItems))
    );
  }

  removeItem(cartItemId: number): Observable<Cart> {
    return this.http.delete(this.apiUrl + '/' + cartItemId).pipe(
      switchMap(() => this.getCart())
    );
  }
}
