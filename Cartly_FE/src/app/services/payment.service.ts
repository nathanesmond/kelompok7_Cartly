// Mengirim konfirmasi atau pembatalan berdasarkan ID pembayaran tanpa payment gateway sungguhan.
// Route cancel saat ini masih membutuhkan implementasi service backend yang belum tersedia.

import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { PaymentResponse } from '../models/checkout.model';

@Injectable({ providedIn: 'root' })
export class PaymentService {
  private http = inject(HttpClient);
  private apiUrl = 'https://localhost:7140/api/payment';

  confirmPayment(paymentId: number): Observable<PaymentResponse> {
    return this.http.post<PaymentResponse>(this.apiUrl + '/' + paymentId + '/confirm', {});
  }

  cancelPayment(paymentId: number): Observable<PaymentResponse> {
    return this.http.post<PaymentResponse>(this.apiUrl + '/' + paymentId + '/cancel', {});
  }
}
