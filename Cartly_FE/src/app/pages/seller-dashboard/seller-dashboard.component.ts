// Seller layout combines the sidebar with the active products or orders child route.

import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { SellerSidebarComponent } from './components/seller-sidebar/seller-sidebar.component';

@Component({
  selector: 'app-seller-dashboard',
  standalone: true,
  imports: [RouterOutlet, SellerSidebarComponent],
  templateUrl: './seller-dashboard.component.html',
  styleUrl: './seller-dashboard.component.css'
})
export class SellerDashboardComponent {

}
