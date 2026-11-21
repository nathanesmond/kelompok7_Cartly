import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

import { PaymentDetail } from '../models/payment.model';

@Injectable({
  providedIn: 'root',
})
export class PaymentService {
  private http = inject(HttpClient);
  private apiUrl = 'https://localhost:7140/api/payment';

  getPaymentDetail(paymentId: number): Observable<PaymentDetail> {
    return this.http.get<PaymentDetail>(`${this.apiUrl}/${paymentId}`);
  }

  confirmPayment(paymentId: number): Observable<boolean> {
    return this.http.post<boolean>(`${this.apiUrl}/${paymentId}/confirm`, {});
  }

  cancelPayment(paymentId: number): Observable<boolean> {
    return this.http.post<boolean>(`${this.apiUrl}/${paymentId}/cancel`, {});
  }
}
