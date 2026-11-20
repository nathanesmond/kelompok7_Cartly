
import {
  Component,
  DestroyRef,
  OnInit,
  inject
} from '@angular/core';

import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

import { OrderService } from '../../../services/order.service';
import { OrderHistory } from '../../../models/order.model';
import { OrdersListComponent } from '../../../shared/orders-list/orders-list.component';

@Component({
  selector: 'app-seller-orders',
  standalone: true,
  imports: [OrdersListComponent],
  templateUrl: './seller-orders.component.html',
  styleUrl: './seller-orders.component.css'
})
export class SellerOrdersComponent implements OnInit {

  private orderService = inject(OrderService);
  private destroyRef = inject(DestroyRef);

  orders: OrderHistory[] = [];

  isLoading = true;
  errorMessage = '';

  ngOnInit(): void {
    this.loadOrders();
  }

  loadOrders(): void {
    this.isLoading = true;
    this.errorMessage = '';

    this.orderService.getSellerOrders()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (orders) => {
          this.orders = orders;
          this.isLoading = false;
        },
        error: (error) => {
          console.error('Seller orders error:', error);
          this.errorMessage = 'Unable to load seller orders.';
          this.isLoading = false;
        }
      });
  }
}
