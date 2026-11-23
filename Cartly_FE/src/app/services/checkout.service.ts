// Create an unpaid order using only the selected payment method. Totals and discounts are calculated in the backend.
// Card/CVC fields are visual simulation inputs and are not sent to this API.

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
