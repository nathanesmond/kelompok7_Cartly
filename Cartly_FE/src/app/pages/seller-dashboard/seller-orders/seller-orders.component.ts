
import {
  Component,
  DestroyRef,
  OnInit,
  inject
} from '@angular/core';

import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

import { OrderService } from '../../../services/order.service';
import { BehaviorSubject, catchError, debounceTime, of, switchMap } from 'rxjs';
import { Category } from '../../../models/category.model';
import { CategoryService } from '../../../services/category.service';
import { OrderHistory, OrderFilters } from '../../../models/order.model';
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

  private categoryService = inject(CategoryService);
  private filters$ = new BehaviorSubject<OrderFilters>({});
  categories: Category[] = [];
  orders: OrderHistory[] = [];

  isLoading = true;
  errorMessage = '';

  // Memuat kategori dan mendengarkan perubahan filter; debounce mengurangi request dan switchMap mempertahankan hasil terbaru.
  ngOnInit(): void {
    this.categoryService.getAllCategories()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: categories => this.categories = categories,
        error: () => this.errorMessage = 'Unable to load categories.'
      });

    this.filters$.pipe(
      debounceTime(300),
      switchMap(filters => {
        this.isLoading = true;
        this.errorMessage = '';
        return this.orderService.getSellerOrders(filters).pipe(
          catchError(error => {
            this.errorMessage = error.error?.message || 'Unable to load orders.';
            return of([] as OrderHistory[]);
          })
        );
      }),
      takeUntilDestroyed(this.destroyRef)
    ).subscribe(orders => {
      this.orders = orders;
      this.isLoading = false;
    });
  }

  // Memuat ulang riwayat setelah konfirmasi kirim/terima dengan mempertahankan filter yang sedang dipilih.
  refreshOrders(): void {
    this.filters$.next(this.filters$.value);
  }

  // Menerima pilihan filter dari OrdersListComponent dan memicu pencarian backend.
  loadOrders(filters: OrderFilters = {}): void {
    this.filters$.next(filters);
  }
}
