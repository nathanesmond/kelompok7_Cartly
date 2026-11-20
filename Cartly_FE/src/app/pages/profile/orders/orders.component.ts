
import { Component } from '@angular/core';
import { CurrencyPipe, DatePipe } from '@angular/common';
import {
  FormControl,
  ReactiveFormsModule
} from '@angular/forms';

type OrderStatus =
  | 'To pay'
  | 'Packing'
  | 'Shipped'
  | 'Delivered'
  | 'Cancelled';

type OrderFilter = 'All' | OrderStatus;

interface OrderItem {
  productId: number;
  name: string;
  category: string;
  quantity: number;
  price: number;
  image: string;
}

interface Order {
  orderId: number;
  orderNumber: string;
  date: string;
  status: OrderStatus;
  total: number;
  items: OrderItem[];
}

@Component({
  selector: 'app-orders',
  standalone: true,
  imports: [
    CurrencyPipe,
    DatePipe,
    ReactiveFormsModule
  ],
  templateUrl: './orders.component.html'
})
export class OrdersComponent {

  // Search and date controls
  searchControl = new FormControl('', {
    nonNullable: true
  });

  dateRangeControl = new FormControl('3', {
    nonNullable: true
  });

  // Status filtering
  selectedStatus: OrderFilter = 'All';

  statuses: OrderFilter[] = [
    'All',
    'To pay',
    'Packing',
    'Shipped',
    'Delivered',
    'Cancelled'
  ];

  // Pagination
  currentPage = 1;
  pageSize = 3;

  // Temporary UI data
  orders: Order[] = [
    {
      orderId: 1051,
      orderNumber: 'AUR-1051',
      date: '2026-11-18',
      status: 'Packing',
      total: 480000,
      items: [
        {
          productId: 1,
          name: 'Ember Carafe',
          category: 'Glassware',
          quantity: 1,
          price: 480000,
          image: ''
        }
      ]
    },
    {
      orderId: 1050,
      orderNumber: 'AUR-1050',
      date: '2026-11-16',
      status: 'Shipped',
      total: 1020000,
      items: [
        {
          productId: 2,
          name: 'Oak Serving Tray',
          category: 'Tableware',
          quantity: 1,
          price: 640000,
          image: ''
        },
        {
          productId: 3,
          name: 'Brass Candleholder',
          category: 'Decor',
          quantity: 1,
          price: 380000,
          image: ''
        }
      ]
    },
    {
      orderId: 1042,
      orderNumber: 'AUR-1042',
      date: '2026-11-12',
      status: 'Delivered',
      total: 960000,
      items: [
        {
          productId: 4,
          name: 'Linen Throw',
          category: 'Textiles',
          quantity: 1,
          price: 960000,
          image: ''
        }
      ]
    },
    {
      orderId: 1017,
      orderNumber: 'AUR-1017',
      date: '2026-10-28',
      status: 'Delivered',
      total: 1420000,
      items: [
        {
          productId: 5,
          name: 'Nocturne Lamp',
          category: 'Lighting',
          quantity: 1,
          price: 1420000,
          image: ''
        }
      ]
    },
    {
      orderId: 986,
      orderNumber: 'AUR-986',
      date: '2026-10-03',
      status: 'Delivered',
      total: 580000,
      items: [
        {
          productId: 6,
          name: 'Stoneware Mug Set',
          category: 'Tableware',
          quantity: 1,
          price: 580000,
          image: ''
        }
      ]
    }
  ];

  // Status counts
  getStatusCount(status: OrderFilter): number {
    if (status === 'All') {
      return this.orders.length;
    }

    return this.orders.filter(
      order => order.status === status
    ).length;
  }

  selectStatus(status: OrderFilter): void {
    this.selectedStatus = status;
    this.currentPage = 1;
  }

  // Search + status + date filtering
  get filteredOrders(): Order[] {
    const search = this.searchControl.value
      .trim()
      .toLowerCase();

    const months = Number(this.dateRangeControl.value);

    return this.orders.filter(order => {

      const matchesSearch =
        order.orderNumber.toLowerCase().includes(search) ||
        order.items.some(item =>
          item.name.toLowerCase().includes(search)
        );

      const matchesStatus =
        this.selectedStatus === 'All' ||
        order.status === this.selectedStatus;

      let matchesDate = true;

      if (months > 0) {
        const cutoff = new Date();
        cutoff.setMonth(cutoff.getMonth() - months);

        matchesDate =
          new Date(order.date + 'T00:00:00') >= cutoff;
      }

      return matchesSearch && matchesStatus && matchesDate;
    }).sort(
      (a, b) => b.date.localeCompare(a.date)
    );
  }

  // Pagination
  get totalPages(): number {
    return Math.ceil(
      this.filteredOrders.length / this.pageSize
    );
  }

  get pageNumbers(): number[] {
    return Array.from(
      { length: this.totalPages },
      (_, i) => i + 1
    );
  }

  get paginatedOrders(): Order[] {
    const start = (this.currentPage - 1) * this.pageSize;

    return this.filteredOrders.slice(
      start,
      start + this.pageSize
    );
  }

  changePage(page: number): void {
    if (page < 1 || page > this.totalPages) {
      return;
    }

    this.currentPage = page;
  }

  // Shipment progress
  getProgress(status: OrderStatus): number {
    switch (status) {
      case 'To pay': return 0;
      case 'Packing': return 2;
      case 'Shipped': return 3;
      case 'Delivered': return 4;
      default: return 0;
    }
  }

  // Placeholder until backend actions are implemented
  actionMessage = '';

  onAction(action: string, order: Order): void {
    this.actionMessage =
      `${action} for ${order.orderNumber} is not connected yet.`;
  }
}
