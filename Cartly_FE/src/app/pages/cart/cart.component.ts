import { CurrencyPipe } from '@angular/common';
import { Component, DestroyRef, OnInit, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Observable, finalize } from 'rxjs';
import { Cart, CartItem } from '../../models/cart.model';
import { CartService } from '../../services/cart.service';

@Component({
  selector: 'app-cart',
  standalone: true,
  imports: [CurrencyPipe, RouterLink],
  templateUrl: './cart.component.html',
  styleUrl: './cart.component.css'
})
// Display the server cart and membership totals, with quantity controls, removal, and checkout eligibility.
export class CartComponent implements OnInit {
  private cartService = inject(CartService);
  private destroyRef = inject(DestroyRef);
  cart: Cart | null = null;
  isLoading = true;
  isSaving = false;
  errorMessage = '';

  ngOnInit(): void { this.loadCart(); }

  // Load authoritative cart values; finalize clears loading on success, failure, or unsubscription.
  loadCart(): void {
    this.isLoading = true;
    this.errorMessage = '';
    this.cartService.getCart().pipe(
      finalize(() => this.isLoading = false),
      takeUntilDestroyed(this.destroyRef)
    ).subscribe({
      next: cart => this.cart = cart,
      error: error => this.errorMessage = error.error?.message ?? 'Unable to load your cart.'
    });
  }

  // Enable checkout only with valid server totals and available items; the backend validates these again.
  get canCheckout(): boolean {
    return !!this.cart?.membership && Number.isFinite(this.cart.totalAmount) && !!this.cart.items.length && this.cart.items.every(
      item => item.status && item.quantity <= item.stock
    );
  }

  updateQuantity(item: CartItem, event: Event): void {
    const input = event.target as HTMLInputElement;
    const quantity = Number(input.value);
    if (!Number.isInteger(quantity) || quantity < 1 || quantity > item.stock) {
      input.value = String(item.quantity);
      this.errorMessage = 'Choose a whole quantity between 1 and the available stock.';
      return;
    }
    if (quantity === item.quantity || this.isSaving) return;
    this.save(this.cartService.updateQuantity(item.cartItemId, quantity), () => input.value = String(item.quantity));
  }

  changeQuantity(item: CartItem, change: number): void {
    const quantity = item.quantity + change;
    if (this.isSaving || quantity < 1 || (item.stock != null && quantity > item.stock)) return;
    this.save(this.cartService.updateQuantity(item.cartItemId, quantity));
  }

  removeItem(item: CartItem): void {
    if (!this.isSaving) this.save(this.cartService.removeItem(item.cartItemId));
  }

  // Share the saving/error flow across cart edits and replace the displayed cart with the API response.
  private save(request: Observable<Cart>, onError?: () => void): void {
    this.isSaving = true;
    this.errorMessage = '';
    request.pipe(finalize(() => this.isSaving = false), takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: cart => this.cart = cart,
        error: error => {
          onError?.();
          this.errorMessage = error.error?.message ?? 'Unable to update your cart.';
        }
      });
  }

  // Resolve backend upload paths and provide a placeholder for products without an image.
  imageUrl(image: string | null | undefined): string {
    if (!image) return 'assets/images/product-placeholder.svg';
    return image.startsWith('/uploads/') ? 'https://localhost:7140' + image : image;
  }
}
