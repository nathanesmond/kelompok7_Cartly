import { Component, Input, inject } from '@angular/core';
import { CurrencyPipe, DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { OrderHistory, OrdersMode } from '../../models/order.model';
import { Router } from '@angular/router';

@Component({
  selector: 'app-orders-list',
  standalone: true,
  imports: [CurrencyPipe, DatePipe, FormsModule],
  templateUrl: './orders-list.component.html',
  styleUrl: './orders-list.component.css',
})
export class OrdersListComponent {
  @Input() orders: OrderHistory[] = [];
  @Input() mode: OrdersMode = 'buyer';
  @Input() isLoading = false;
  @Input() errorMessage = '';

  private readonly apiUrl = 'https://localhost:7140';
  private router = inject(Router);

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
    { value: 'CANCELLED', label: 'Cancelled' },
  ];

  progressSteps = [
    { value: 'AWAITING_PAYMENT', label: 'Placed' },
    { value: 'PACKAGED', label: 'Packaged' },
    { value: 'SHIPPED', label: 'Shipped' },
    { value: 'DELIVERED', label: 'Delivered' },
  ];

  get title(): string {
    return this.mode === 'seller' ? 'Seller orders' : 'My orders';
  }

  get description(): string {
    return this.mode === 'seller'
      ? 'View orders containing products you sold.'
      : 'Track and review your purchases.';
  }

  get filteredOrders(): OrderHistory[] {
    const search = this.searchTerm.trim().toLowerCase();

    return this.orders.filter((order) => {
      const matchesSearch =
        !search ||
        order.orderNumber.toString().includes(search) ||
        order.orderId.toString().includes(search) ||
        order.items.some((item) =>
          item.productName.toLowerCase().includes(search),
        );

      const matchesStatus =
        this.selectedStatus === 'ALL' || order.status === this.selectedStatus;

      const orderDate = order.orderDate.slice(0, 10);

      const matchesStartDate = !this.startDate || orderDate >= this.startDate;

      const matchesEndDate = !this.endDate || orderDate <= this.endDate;

      return (
        matchesSearch && matchesStatus && matchesStartDate && matchesEndDate
      );
    });
  }

  get totalPages(): number {
    return Math.max(1, Math.ceil(this.filteredOrders.length / this.pageSize));
  }

  get paginatedOrders(): OrderHistory[] {
    const safePage = Math.min(this.currentPage, this.totalPages);
    const start = (safePage - 1) * this.pageSize;

    return this.filteredOrders.slice(start, start + this.pageSize);
  }

  get displayStart(): number {
    if (this.filteredOrders.length === 0) return 0;

    return (
      (Math.min(this.currentPage, this.totalPages) - 1) * this.pageSize + 1
    );
  }

  get displayEnd(): number {
    return Math.min(
      this.currentPage * this.pageSize,
      this.filteredOrders.length,
    );
  }

  selectStatus(status: string): void {
    this.selectedStatus = status;
    this.currentPage = 1;
  }

  resetPage(): void {
    this.currentPage = 1;
  }

  goToPage(page: number): void {
    if (page < 1 || page > this.totalPages) return;

    this.currentPage = page;
  }

  goToPayment(order: OrderHistory): void {
    if (!order.paymentId) return;

    this.router.navigate(['/payment', order.paymentId]);
  }

  clearFilters(): void {
    this.searchTerm = '';
    this.selectedStatus = 'ALL';
    this.startDate = '';
    this.endDate = '';
    this.currentPage = 1;
  }

  imageUrl(image: string): string {
    if (!image) return '';

    if (image.startsWith('https://') || image.startsWith('http://')) {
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
      CANCELLED: 'Cancelled',
    };

    return labels[status] ?? status.replace(/_/g, ' ');
  }

  statusBadgeClass(status: string): string {
    const classes: Record<string, string> = {
      AWAITING_PAYMENT: 'bg-warning-subtle text-warning-emphasis',
      PACKAGED: 'bg-info-subtle text-info-emphasis',
      SHIPPED: 'bg-primary-subtle text-primary-emphasis',
      DELIVERED: 'bg-success-subtle text-success',
      CANCELLED: 'bg-danger-subtle text-danger',
    };

    return classes[status] ?? 'bg-light text-dark border';
  }

  isStepReached(orderStatus: string, step: string): boolean {
    if (orderStatus === 'CANCELLED') return false;

    const currentIndex = this.progressSteps.findIndex(
      (s) => s.value === orderStatus,
    );

    const stepIndex = this.progressSteps.findIndex((s) => s.value === step);

    return currentIndex >= 0 && stepIndex >= 0 && stepIndex <= currentIndex;
  }
}
