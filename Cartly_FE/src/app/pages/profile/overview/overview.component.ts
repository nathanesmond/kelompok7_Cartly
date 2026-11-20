import { CurrencyPipe, DatePipe } from '@angular/common';
import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-overview',
  standalone: true,
  imports: [RouterLink, CurrencyPipe, DatePipe],
  templateUrl: './overview.component.html',
  styleUrl: './overview.component.css'
})
export class OverviewComponent {
  user = {
    name: 'Sample Customer',
    email: 'customer@example.com',
    phone: '081200000000',
    address: 'Bandung, Indonesia',
    totalPurchased: 2500000,
    MembershipTier: 0,
    YearlySpending: 1500000
  };

  recentOrders = [
    {
      orderId: 1042,
      date: '2026-11-12',
      status: 'Delivered',
      total: 960000
    },
    {
      orderId: 1017,
      date: '2026-10-28',
      status: 'Delivered',
      total: 1420000
    },
    {
      orderId: 986,
      date: '2026-10-03',
      status: 'Delivered',
      total: 580000
    }
  ];

  get initials(): string {
    return this.user.name
      .split(' ')
      .slice(0, 2)
      .map(word => word.charAt(0))
      .join('')
      .toUpperCase();
  }
}
