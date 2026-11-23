import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable, switchMap, tap } from 'rxjs';
import { AddCartItemRequest, Cart } from '../models/cart.model';

@Injectable({ providedIn: 'root' })
// Call the cart API and publish the server totalItems value for the navbar badge.
export class CartService {
  private http = inject(HttpClient);
  private apiUrl = 'https://localhost:7140/api/cart';
  private countSubject = new BehaviorSubject(0);
  count$ = this.countSubject.asObservable();

  resetCount(): void { this.countSubject.next(0); }

  // Refresh both the cart data and shared badge count from the backend.
  getCart(): Observable<Cart> {
    return this.http.get<Cart>(this.apiUrl).pipe(
      tap(cart => this.countSubject.next(cart.totalItems))
    );
  }

  // Send a product ID and quantity; the API merges quantities and calculates the returned totals.
  addItem(request: AddCartItemRequest): Observable<Cart> {
    return this.http.post<Cart>(this.apiUrl, request).pipe(
      tap(cart => this.countSubject.next(cart.totalItems))
    );
  }

  // Replace an item quantity on the server and update the badge from its response.
  updateQuantity(cartItemId: number, quantity: number): Observable<Cart> {
    return this.http.put<Cart>(this.apiUrl + '/' + cartItemId, { quantity }).pipe(
      tap(cart => this.countSubject.next(cart.totalItems))
    );
  }

  // Deletion returns no cart data, so switchMap reloads the cart after the delete succeeds.
  removeItem(cartItemId: number): Observable<Cart> {
    return this.http.delete(this.apiUrl + '/' + cartItemId).pipe(
      switchMap(() => this.getCart())
    );
  }
}
