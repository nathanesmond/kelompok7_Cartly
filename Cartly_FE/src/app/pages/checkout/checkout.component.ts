import { CurrencyPipe } from '@angular/common';
import { Component, DestroyRef, OnInit, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { finalize, forkJoin, switchMap } from 'rxjs';
import { Cart } from '../../models/cart.model';
import { OrderHistory } from '../../models/order.model';
import { PaymentMethod } from '../../models/checkout.model';
import { User } from '../../models/user.model';
import { CartService } from '../../services/cart.service';
import { CheckoutService } from '../../services/checkout.service';
import { PaymentService } from '../../services/payment.service';
import { OrderService } from '../../services/order.service';
import { UserService } from '../../services/user.service';

@Component({
  selector: 'app-checkout',
  standalone: true,
  imports: [CurrencyPipe, FormsModule, RouterLink],
  templateUrl: './checkout.component.html',
  styleUrl: './checkout.component.css'
})
// Coordinate checkout, simulated payment, and recovery of an existing unpaid order.
export class CheckoutComponent implements OnInit {
  private cartService = inject(CartService);
  private checkoutService = inject(CheckoutService);
  private paymentService = inject(PaymentService);
  private orderService = inject(OrderService);
  private userService = inject(UserService);
  private destroyRef = inject(DestroyRef);
  cart: Cart | null = null;
  order: OrderHistory | null = null;
  user: User | null = null;
  paymentMethod: PaymentMethod = 'CREDIT_CARD';
  isLoading = true;
  isSaving = false;
  errorMessage = '';
  successMessage = '';

  ngOnInit(): void { this.loadCheckout(); }

  // Fetch cart, unpaid orders, and profile in parallel so a page reload can resume a pending payment.
  loadCheckout(): void {
    this.isLoading = true;
    this.errorMessage = '';
    forkJoin({
      cart: this.cartService.getCart(),
      orders: this.orderService.getBuyerOrders({ status: 'AWAITING_PAYMENT' }),
      user: this.userService.getMyProfile()
    }).pipe(
      finalize(() => this.isLoading = false),
      takeUntilDestroyed(this.destroyRef)
    ).subscribe({
      next: ({ cart, orders, user }) => {
        this.cart = cart;
        this.user = user;
        this.order = orders.find(order => order.paymentStatus === 'PENDING') ?? null;
      },
      error: error => this.errorMessage = error.error?.message ?? 'Unable to load checkout.'
    });
  }

  get canCheckout(): boolean {
    return !!this.cart?.membership && Number.isFinite(this.cart.totalAmount) && !!this.cart.items.length && this.cart.items.every(
      item => item.status && item.quantity <= item.stock
    );
  }

  // Create a pending order without confirming payment; map its response into the order summary shape.
  placeOrder(): void {
    if (this.isSaving || this.order || !this.canCheckout) return;
    this.isSaving = true;
    this.errorMessage = '';
    this.successMessage = '';
    this.checkoutService.checkout(this.paymentMethod).pipe(
      finalize(() => this.isSaving = false),
      takeUntilDestroyed(this.destroyRef)
    ).subscribe({
      next: result => {
        this.order = {
          orderId: result.orderId, orderNumber: result.orderNumber, orderDate: result.orderDate,
          paymentId: result.paymentId, status: result.orderStatus, paymentStatus: result.paymentStatus,
          paymentMethod: result.paymentMethod, subTotal: result.subTotal, discount: result.discount,
          total: result.totalAmount,
          items: result.items.map(item => ({ ...item, orderId: result.orderId, orderItemId: 0, sellerName: item.sellerName ?? '' }))
        };
      },
      error: error => this.errorMessage = error.error?.message ?? 'Unable to place your order.'
    });
  }

  // Create an order, then confirm its simulated payment. Keep the created order so failed payment can be retried.
  // Only paymentMethod is sent; card number, expiry, and CVC do not affect this simulation.
  pay(): void {
    if (this.isSaving || this.order || !this.canCheckout) return;
    this.isSaving = true;
    this.errorMessage = '';
    this.checkoutService.checkout(this.paymentMethod).pipe(
      switchMap(result => {
        this.order = {
          orderId: result.orderId, orderNumber: result.orderNumber, orderDate: result.orderDate,
          paymentId: result.paymentId, status: result.orderStatus, paymentStatus: result.paymentStatus,
          paymentMethod: result.paymentMethod, subTotal: result.subTotal, discount: result.discount,
          total: result.totalAmount,
          items: result.items.map(item => ({ ...item, orderId: result.orderId, orderItemId: 0, sellerName: item.sellerName }))
        };
        return this.paymentService.confirmPayment(result.paymentId);
      }),
      finalize(() => this.isSaving = false),
      takeUntilDestroyed(this.destroyRef)
    ).subscribe({
      next: result => {
        if (!result.success) { this.errorMessage = result.message; return; }
        this.order!.status = 'PACKAGED';
        this.order!.paymentStatus = 'SUCCESS';
        this.successMessage = 'Simulated payment complete. Your order is confirmed.';
        forkJoin({ cart: this.cartService.getCart(), user: this.userService.getMyProfile() })
          .pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
            next: ({ cart, user }) => { this.cart = cart; this.user = user; },
            error: () => this.errorMessage = 'Payment succeeded. Reload to refresh account details.'
          });
      },
      error: error => this.errorMessage = error.error?.message ?? 'Unable to complete payment. You can retry your unpaid order.'
    });
  }

  confirmPayment(): void { this.updatePayment('confirm'); }
  cancelPayment(): void { this.updatePayment('cancel'); }

  // Confirm or cancel an existing pending payment, then reload cart and profile to reflect server changes.
  private updatePayment(action: 'confirm' | 'cancel'): void {
    const order = this.order;
    if (this.isSaving || !order?.paymentId || order.paymentStatus !== 'PENDING') return;
    this.isSaving = true;
    this.errorMessage = '';
    const request = action === 'confirm'
      ? this.paymentService.confirmPayment(order.paymentId)
      : this.paymentService.cancelPayment(order.paymentId);
    request.pipe(
      finalize(() => this.isSaving = false),
      takeUntilDestroyed(this.destroyRef)
    ).subscribe({
      next: result => {
        if (!result.success) {
          this.errorMessage = result.message;
          return;
        }
        order.paymentStatus = action === 'confirm' ? 'SUCCESS' : 'CANCELLED';
        order.status = action === 'confirm' ? 'PACKAGED' : 'CANCELLED';
        this.successMessage = action === 'confirm'
          ? 'Payment confirmed. Your order is being prepared.'
          : 'Order cancelled. Your items remain in your cart.';
        forkJoin({ cart: this.cartService.getCart(), user: this.userService.getMyProfile() })
          .pipe(takeUntilDestroyed(this.destroyRef))
          .subscribe({
            next: ({ cart, user }) => { this.cart = cart; this.user = user; },
            error: () => this.errorMessage = 'Your payment was updated, but account details could not refresh. Reload to see the latest details.'
          });
      },
      error: error => this.errorMessage = error.error?.message ?? 'Unable to update payment.'
    });
  }
}
