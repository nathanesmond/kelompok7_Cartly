import { CurrencyPipe, DatePipe, DecimalPipe } from '@angular/common';
import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { UserService } from '../../../services/user.service';
import { User } from '../../../models/user.model';

@Component({
  selector: 'app-overview',
  standalone: true,
  imports: [RouterLink, CurrencyPipe, DatePipe, DecimalPipe],
  templateUrl: './overview.component.html',
  styleUrl: './overview.component.css'
})
export class OverviewComponent {
  private userService = inject(UserService)

  user: User | null = null;
  isLoading = true;
  errorMessage = '';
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


  get membershipBadgeUrl(): string {
    const tier = this.membership.tier.toLowerCase();

    return `/images/badges/${tier}.png`;
  }



  get membership() {

    const spending = Math.max(
      0,
      Number(this.user?.yearlySpending ?? 0)
    );

    let tier = 'Bronze';
    let nextTier: string | null = 'Silver';

    let tierStart = 0;
    let nextTierMinimum: number | null = 10_000_000;

    if (spending > 100_000_000) {

      tier = 'Platinum';
      nextTier = null;

      tierStart = 100_000_000;
      nextTierMinimum = null;

    } else if (spending > 50_000_000) {

      tier = 'Gold';
      nextTier = 'Platinum';

      tierStart = 50_000_000;
      nextTierMinimum = 100_000_000;

    } else if (spending > 10_000_000) {

      tier = 'Silver';
      nextTier = 'Gold';

      tierStart = 10_000_000;
      nextTierMinimum = 50_000_000;

    }

    // Platinum = maximum progress
    if (nextTierMinimum === null) {
      return {
        tier,
        nextTier: null,
        spending,
        tierStart,
        nextTierMinimum: null,
        remaining: 0,
        progress: 100
      };
    }

    const remaining = Math.max(
      0,
      nextTierMinimum - spending
    );

    const progress = Math.min(
      100,
      Math.max(
        0,
        ((spending - tierStart) /
          (nextTierMinimum - tierStart)) * 100
      )
    );

    return {
      tier,
      nextTier,
      spending,
      tierStart,
      nextTierMinimum,
      remaining,
      progress
    };
  }

}
