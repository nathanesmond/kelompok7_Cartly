
import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';

import { OrderHistory, OrderFilters } from '../models/order.model';

@Injectable({
  providedIn: 'root'
})
// Fetch server-filtered buyer/seller history and send shipment or receipt confirmations.
export class OrderService {

  private http = inject(HttpClient);

  private readonly apiUrl =
    'https://localhost:7140/api/orders';

  // Omit empty filters so the API can apply its default behavior.
  private getParams(filters: OrderFilters): HttpParams {
    let params = new HttpParams();
    for (const [key, value] of Object.entries(filters)) {
      if (value !== undefined && value !== '') params = params.set(key, value);
    }
    return params;
  }

  // Seller action: mark their items shipped; the backend decides when the whole order is shipped.
  confirmShipment(orderId: number): Observable<{ message: string }> {
    return this.http.post<{ message: string }>(this.apiUrl + '/' + orderId + '/ship', {});
  }

  // Buyer action: request SHIPPED to DELIVERED after receiving the package.
  confirmReceived(orderId: number): Observable<{ message: string }> {
    return this.http.post<{ message: string }>(this.apiUrl + '/' + orderId + '/receive', {});
  }

  getBuyerOrders(filters: OrderFilters = {}): Observable<OrderHistory[]> {
    return this.http.get<OrderHistory[]>(
      `${this.apiUrl}/mine`, { params: this.getParams(filters) }
    );
  }

  getSellerOrders(filters: OrderFilters = {}): Observable<OrderHistory[]> {
    return this.http.get<OrderHistory[]>(
      `${this.apiUrl}/seller`, { params: this.getParams(filters) }
    );
  }
}
