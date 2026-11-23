// Profile layout hosts overview, orders, and edit child routes, with a confirmation dialog before logout.

import { Component, inject, Inject } from '@angular/core';
import { Router, RouterOutlet } from '@angular/router';
import { ProfileSidebarComponent } from './components/profile-sidebar/profile-sidebar.component';
import { OverviewComponent } from './overview/overview.component';
import { AuthService } from '../../services/auth.service';
import { NgIf } from '@angular/common';

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [ProfileSidebarComponent, RouterOutlet, OverviewComponent, NgIf],
  templateUrl: './profile.component.html',
  styleUrl: './profile.component.css'
})
export class ProfileComponent {
  private auth = inject(AuthService);
  router = inject(Router);

  get isOrdersPage(): boolean {
    return this.router.url.startsWith('/profile/orders');
  }

  get isEditPage(): boolean {
    return this.router.url.startsWith('/profile/edit');
  }

  logout(): void {
    this.auth.logout();
    this.router.navigate(['/login']);
  }

  showLogoutModal = false;

  confirmLogout(): void {
    this.showLogoutModal = false;
    this.logout();
  }
}
