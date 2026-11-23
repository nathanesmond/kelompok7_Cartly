// Send confirmation or cancellation for an existing payment ID; no actual payment gateway is called.
// The cancel route currently needs its missing backend service implementation restored.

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
