import { Component, OnInit, inject } from '@angular/core';
import { CommonModule, registerLocaleData } from '@angular/common';
import localeId from '@angular/common/locales/id';
import { Router, RouterLink } from '@angular/router';

import { Cart } from '../../models/cart.model';
import { PaymentMethod } from '../../models/checkout.model';

import { CartService } from '../../services/cart.service';
import { CheckoutService } from '../../services/checkout.service';

registerLocaleData(localeId);

@Component({
  selector: 'app-checkout',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './checkout.component.html',
  styleUrl: './checkout.component.css',
})
export class CheckoutComponent implements OnInit {
  private cartService = inject(CartService);
  private checkoutService = inject(CheckoutService);
  private router = inject(Router);

  cart: Cart | null = null;

  selectedPaymentMethod: PaymentMethod = 'CASH';

  isLoading = true;
  isSubmitting = false;

  errorMessage = '';

  ngOnInit(): void {
    this.loadCart();
  }

  loadCart(): void {
    this.isLoading = true;
    this.errorMessage = '';

    this.cartService.getCart().subscribe({
      next: (response) => {
        this.cart = response;
        this.isLoading = false;
      },
      error: (error) => {
        console.error('Failed to load cart:', error);
        this.errorMessage = 'Gagal memuat keranjang.';
        this.isLoading = false;
      },
    });
  }

  selectPaymentMethod(method: PaymentMethod): void {
    this.selectedPaymentMethod = method;
  }

  checkout(): void {
    if (!this.cart || this.cart.items.length === 0) {
      return;
    }

    this.isSubmitting = true;
    this.errorMessage = '';

    this.checkoutService
      .checkout({
        paymentMethod: this.selectedPaymentMethod,
      })
      .subscribe({
        next: (response) => {
          this.isSubmitting = false;

          this.router.navigate(['/payment', response.paymentId]);
        },
        error: (error) => {
          console.error('Checkout failed:', error);

          this.errorMessage =
            error.error?.message || 'Checkout gagal. Silakan coba lagi.';

          this.isSubmitting = false;
        },
      });
  }
}
