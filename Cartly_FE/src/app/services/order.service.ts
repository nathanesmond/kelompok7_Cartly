
import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';

import { OrderHistory, OrderFilters } from '../models/order.model';

@Injectable({
  providedIn: 'root'
})
export class OrderService {

  private http = inject(HttpClient);

  private readonly apiUrl =
    'https://localhost:7140/api/orders';

  private getParams(filters: OrderFilters): HttpParams {
    let params = new HttpParams();
    for (const [key, value] of Object.entries(filters)) {
      if (value !== undefined && value !== '') params = params.set(key, value);
    }
    return params;
  }

  confirmShipment(orderId: number): Observable<{ message: string }> {
    return this.http.post<{ message: string }>(this.apiUrl + '/' + orderId + '/ship', {});
  }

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
