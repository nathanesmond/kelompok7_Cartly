// Membuat pesanan belum dibayar hanya dengan metode pembayaran pilihan pengguna; total dan diskon dihitung backend.
// Nomor kartu/CVC hanya input visual simulasi dan tidak dikirim ke API ini.

import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { CheckoutResponse, PaymentMethod } from '../models/checkout.model';

@Injectable({ providedIn: 'root' })
export class CheckoutService {
  private http = inject(HttpClient);
  private apiUrl = 'https://localhost:7140/api/checkout';

  checkout(paymentMethod: PaymentMethod): Observable<CheckoutResponse> {
    return this.http.post<CheckoutResponse>(this.apiUrl, { paymentMethod });
  }
}
