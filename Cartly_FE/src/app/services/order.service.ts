
import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';

import { OrderHistory, OrderFilters } from '../models/order.model';

@Injectable({
  providedIn: 'root'
})
// Mengambil riwayat yang sudah difilter server dan mengirim konfirmasi pengiriman atau penerimaan.
export class OrderService {

  private http = inject(HttpClient);

  private readonly apiUrl =
    'https://localhost:7140/api/orders';

  // Melewatkan filter kosong agar API dapat menggunakan perilaku default.
  private getParams(filters: OrderFilters): HttpParams {
    let params = new HttpParams();
    for (const [key, value] of Object.entries(filters)) {
      if (value !== undefined && value !== '') params = params.set(key, value);
    }
    return params;
  }

  // Aksi penjual untuk menandai barangnya terkirim; backend menentukan kapan seluruh pesanan sudah dikirim.
  confirmShipment(orderId: number): Observable<{ message: string }> {
    return this.http.post<{ message: string }>(this.apiUrl + '/' + orderId + '/ship', {});
  }

  // Aksi pembeli untuk mengubah SHIPPED menjadi DELIVERED setelah paket diterima.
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
