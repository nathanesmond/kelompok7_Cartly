
import { Component, Input, Output, EventEmitter, inject, DestroyRef } from '@angular/core';
import {
  CurrencyPipe,
  DatePipe
} from '@angular/common';
import { Category } from '../../models/category.model';
import { RouterLink } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { finalize } from 'rxjs';
import { OrderService } from '../../services/order.service';
import { FormsModule } from '@angular/forms';

import {
  OrderFilters,
  OrderHistory,
  OrdersMode
} from '../../models/order.model';

@Component({
  selector: 'app-orders-list',
  standalone: true,
  imports: [
    CurrencyPipe,
    DatePipe,
    FormsModule,
    RouterLink
  ],
  templateUrl: './orders-list.component.html',
  styleUrl: './orders-list.component.css'
})
// Komponen pesanan bersama untuk pembeli/penjual: filter, pembagian halaman, progres status, dan konfirmasi tindakan.
export class OrdersListComponent {

  @Input() categories: Category[] = [];
  @Output() filtersChange = new EventEmitter<OrderFilters>();
  @Output() orderUpdated = new EventEmitter<void>();
  private orderService = inject(OrderService);
  private destroyRef = inject(DestroyRef);
  pendingConfirmation: OrderHistory | null = null;
  updatingOrderId: number | null = null;
  actionError = '';
  actionMessage = '';

  // Penjual dapat mengonfirmasi pesanan PACKAGED; pembeli dapat mengonfirmasi penerimaan pesanan SHIPPED.
  canConfirm(order: OrderHistory): boolean {
    return this.mode === 'seller' ? order.status === 'PACKAGED' : order.status === 'SHIPPED';
  }

  // Menampilkan pertanyaan konfirmasi sebelum mengirim request perubahan ke server.
  requestConfirmation(order: OrderHistory): void {
    if (this.updatingOrderId !== null || !this.canConfirm(order)) return;
    this.pendingConfirmation = order;
    this.actionError = '';
    this.actionMessage = '';
  }

  // Memanggil endpoint sesuai peran dan memberi tahu komponen induk untuk memuat ulang riwayat jika berhasil.
  confirmOrder(): void {
    const order = this.pendingConfirmation;
    if (!order || this.updatingOrderId !== null || !this.canConfirm(order)) return;
    this.updatingOrderId = order.orderId;
    const request = this.mode === 'seller'
      ? this.orderService.confirmShipment(order.orderId)
      : this.orderService.confirmReceived(order.orderId);
    request.pipe(
      finalize(() => this.updatingOrderId = null),
      takeUntilDestroyed(this.destroyRef)
    ).subscribe({
      next: result => {
        this.pendingConfirmation = null;
        this.actionMessage = result.message;
        this.orderUpdated.emit();
      },
      error: error => this.actionError = error.error?.message ?? 'Unable to update this order.'
    });
  }

  selectedCategory = '';

  @Input() orders: OrderHistory[] = [];
  @Input() mode: OrdersMode = 'buyer';
  @Input() isLoading = false;
  @Input() errorMessage = '';

  private readonly apiUrl = 'https://localhost:7140';

  searchTerm = '';
  selectedStatus = 'ALL';
  startDate = '';
  endDate = '';

  currentPage = 1;
  pageSize = 5;

  statusFilters = [
    { value: 'ALL', label: 'All orders' },
    { value: 'AWAITING_PAYMENT', label: 'Awaiting payment' },
    { value: 'PACKAGED', label: 'Packaged' },
    { value: 'SHIPPED', label: 'Shipped' },
    { value: 'DELIVERED', label: 'Delivered' },
    { value: 'CANCELLED', label: 'Cancelled' }
  ];

  progressSteps = [
    { value: 'AWAITING_PAYMENT', label: 'Placed' },
    { value: 'PACKAGED', label: 'Packaged' },
    { value: 'SHIPPED', label: 'Shipped' },
    { value: 'DELIVERED', label: 'Delivered' }
  ];

  get title(): string {
    return this.mode === 'seller'
      ? 'Seller orders'
      : 'My orders';
  }

  get description(): string {
    return this.mode === 'seller'
      ? 'View orders containing products you sold.'
      : 'Track and review your purchases.';
  }

  get totalPages(): number {
    return Math.max(
      1,
      Math.ceil(this.orders.length / this.pageSize)
    );
  }

  // Hanya membagi hasil filter backend menjadi beberapa halaman; tidak mencari atau memfilter pesanan secara lokal.
  get paginatedOrders(): OrderHistory[] {
    const safePage = Math.min(this.currentPage, this.totalPages);
    const start = (safePage - 1) * this.pageSize;

    return this.orders.slice(
      start,
      start + this.pageSize
    );
  }

  get displayStart(): number {
    if (this.orders.length === 0) return 0;

    return (Math.min(this.currentPage, this.totalPages) - 1)
      * this.pageSize + 1;
  }

  get displayEnd(): number {
    return Math.min(
      this.currentPage * this.pageSize,
      this.orders.length
    );
  }

  selectStatus(status: string): void {
    this.selectedStatus = status;
    this.resetPage();
  }

  // Kembali ke halaman pertama dan mengirim kata kunci, kategori, status, serta tanggal ke induk untuk pencarian API.
  resetPage(): void {
    this.currentPage = 1;
    this.filtersChange.emit({
      keyword: this.searchTerm.trim(),
      categoryId: this.selectedCategory ? +this.selectedCategory : undefined,
      status: this.selectedStatus === 'ALL' ? undefined : this.selectedStatus,
      startDate: this.startDate,
      endDate: this.endDate
    });
  }

  goToPage(page: number): void {
    if (page < 1 || page > this.totalPages) return;

    this.currentPage = page;
  }

  clearFilters(): void {
    this.searchTerm = '';
    this.selectedStatus = 'ALL';
    this.startDate = '';
    this.endDate = '';
    this.selectedCategory = '';
    this.resetPage();
  }

  imageUrl(image: string): string {
    if (!image) return '';

    if (
      image.startsWith('https://') ||
      image.startsWith('http://')
    ) {
      return image;
    }

    if (image.startsWith('/uploads/')) {
      return `${this.apiUrl}${image}`;
    }

    return image;
  }

  statusLabel(status: string): string {
    const labels: Record<string, string> = {
      AWAITING_PAYMENT: 'Awaiting payment',
      PACKAGED: 'Packaged',
      SHIPPED: 'Shipped',
      DELIVERED: 'Delivered',
      CANCELLED: 'Cancelled'
    };

    return labels[status] ?? status.replace(/_/g, ' ');
  }

  statusBadgeClass(status: string): string {
    const classes: Record<string, string> = {
      AWAITING_PAYMENT: 'bg-warning-subtle text-warning-emphasis',
      PACKAGED: 'bg-info-subtle text-info-emphasis',
      SHIPPED: 'bg-primary-subtle text-primary-emphasis',
      DELIVERED: 'bg-success-subtle text-success',
      CANCELLED: 'bg-danger-subtle text-danger'
    };

    return classes[status] ?? 'bg-light text-dark border';
  }

  // Membandingkan urutan status untuk indikator progres; pesanan CANCELLED tidak menandai tahapan sebagai selesai.
  isStepReached(orderStatus: string, step: string): boolean {
    if (orderStatus === 'CANCELLED') return false;

    const currentIndex = this.progressSteps.findIndex(
      s => s.value === orderStatus
    );

    const stepIndex = this.progressSteps.findIndex(
      s => s.value === step
    );

    return currentIndex >= 0 &&
      stepIndex >= 0 &&
      stepIndex <= currentIndex;
  }
}
