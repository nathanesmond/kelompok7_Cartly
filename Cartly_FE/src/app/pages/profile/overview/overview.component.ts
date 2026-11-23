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
// Menampilkan profil, inisial pengguna, dan progres membership dari backend.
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



  // Menggunakan ringkasan server agar batas tier dan rumus diskon tidak perlu ditulis ulang di Angular.
  get membership() {
    return this.user!.membership;
  }
}
