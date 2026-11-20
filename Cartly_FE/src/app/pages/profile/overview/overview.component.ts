import { CurrencyPipe, DatePipe } from '@angular/common';
import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { UserService } from '../../../services/user.service';
import { User } from '../../../models/user.model';

@Component({
  selector: 'app-overview',
  standalone: true,
  imports: [RouterLink, CurrencyPipe, DatePipe],
  templateUrl: './overview.component.html',
  styleUrl: './overview.component.css'
})
export class OverviewComponent {
  private userService = inject(UserService)

  user: User | null = null;
  isLoading = true;
  errorMessage = '';

  // Temporary until we connect the Orders API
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

  ngOnInit(): void {
    this.loadProfile();
  }

  loadProfile(): void {
    this.isLoading = true;
    this.errorMessage = '';

    this.userService.getMyProfile().subscribe({
      next: (user) => {
        this.user = user;
        this.isLoading = false;
      },
      error: (error) => {
        console.error('Failed to load profile:', error);

        this.errorMessage = 'Unable to load your profile.';
        this.isLoading = false;
      }
    });
  }

  get initials(): string {
    if (!this.user?.name) return '?';

    return this.user.name
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map(word => word.charAt(0))
      .join('')
      .toUpperCase();
  }
}
