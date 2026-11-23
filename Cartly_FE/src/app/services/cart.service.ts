import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable, switchMap, tap } from 'rxjs';
import { AddCartItemRequest, Cart } from '../models/cart.model';

@Injectable({ providedIn: 'root' })
// Mengakses API keranjang dan membagikan totalItems dari server untuk angka pada badge navbar.
export class CartService {
  private http = inject(HttpClient);
  private apiUrl = 'https://localhost:7140/api/cart';
  private countSubject = new BehaviorSubject(0);
  count$ = this.countSubject.asObservable();

  resetCount(): void { this.countSubject.next(0); }

  // Memperbarui data keranjang sekaligus jumlah barang pada badge berdasarkan response backend.
  getCart(): Observable<Cart> {
    return this.http.get<Cart>(this.apiUrl).pipe(
      tap(cart => this.countSubject.next(cart.totalItems))
    );
  }

  // Mengirim ID produk dan jumlah; API menggabungkan jumlah barang serta menghitung total terbaru.
  addItem(request: AddCartItemRequest): Observable<Cart> {
    return this.http.post<Cart>(this.apiUrl, request).pipe(
      tap(cart => this.countSubject.next(cart.totalItems))
    );
  }

  // Mengganti jumlah barang di server dan memperbarui badge dari response.
  updateQuantity(cartItemId: number, quantity: number): Observable<Cart> {
    return this.http.put<Cart>(this.apiUrl + '/' + cartItemId, { quantity }).pipe(
      tap(cart => this.countSubject.next(cart.totalItems))
    );
  }

  // Response penghapusan tidak berisi keranjang, sehingga switchMap mengambil ulang data setelah berhasil.
  removeItem(cartItemId: number): Observable<Cart> {
    return this.http.delete(this.apiUrl + '/' + cartItemId).pipe(
      switchMap(() => this.getCart())
    );
  }
}
