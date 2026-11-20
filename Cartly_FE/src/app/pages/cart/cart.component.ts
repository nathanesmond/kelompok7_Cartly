import { Component, inject, OnInit } from '@angular/core';
import { CartService } from '../../services/cart/cart.service';
import { Cart } from '../../models/cart.model';
import { RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-cart',
  standalone: true,
  imports: [RouterLink, CommonModule ],
  templateUrl: './cart.component.html',
  styleUrl: './cart.component.css'
})
export class CartComponent implements OnInit {
  private cartService = inject(CartService);

  cart: Cart | null = null;
  isLoading = true;
  errorMessage = '';

  ngOnInit(): void {
    this.loadCart();
  }

  loadCart(): void{
    this.isLoading = true;
    this.errorMessage = '';

    this.cartService.getCart().subscribe({
      next: (reponse) => {
        this.cart = reponse;
        this.isLoading = false;
      },
      error: (error) => {
        console.error("failed to load cart:", error);

        this.errorMessage = 'Gagal memuat keranjang',
        this.isLoading = false
      }
    });
  }

}
