import { Component, OnInit, inject } from '@angular/core';
import { CommonModule, CurrencyPipe, DatePipe } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';

import { PaymentDetail } from '../../models/payment.model';
import { PaymentService } from '../../services/payment.service';

@Component({
  selector: 'app-payment',
  standalone: true,
  imports: [CommonModule, CurrencyPipe, DatePipe],
  templateUrl: './payment.component.html',
  styleUrl: './payment.component.css',
})
export class PaymentComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private paymentService = inject(PaymentService);

  payment: PaymentDetail | null = null;
  paymentId = 0;

  isLoading = true;
  isProcessing = false;

  errorMessage = '';
  successMessage = '';

  ngOnInit(): void {
    this.paymentId = Number(this.route.snapshot.paramMap.get('paymentId'));

    if (!Number.isInteger(this.paymentId) || this.paymentId <= 0) {
      this.errorMessage = 'ID pembayaran tidak valid.';
      this.isLoading = false;
      return;
    }

    this.loadPayment();
  }

  loadPayment(): void {
    this.isLoading = true;
    this.errorMessage = '';

    this.paymentService.getPaymentDetail(this.paymentId).subscribe({
      next: (response) => {
        this.payment = response;
        this.isLoading = false;
      },
      error: (error) => {
        console.error('Failed to load payment:', error);

        this.errorMessage =
          error.error?.message || 'Gagal memuat detail pembayaran.';

        this.isLoading = false;
      },
    });
  }

  confirmPayment(): void {
    if (!this.payment || this.isProcessing) {
      return;
    }

    this.isProcessing = true;
    this.errorMessage = '';
    this.successMessage = '';

    this.paymentService.confirmPayment(this.paymentId).subscribe({
      next: () => {
        this.successMessage = 'Pembayaran berhasil dikonfirmasi.';
        this.loadPayment();
        this.isProcessing = false;
      },
      error: (error) => {
        console.error('Confirm payment failed:', error);

        this.errorMessage =
          error.error?.message || 'Gagal mengonfirmasi pembayaran.';

        this.isProcessing = false;
      },
    });
  }

  cancelPayment(): void {
    if (!this.payment || this.isProcessing) {
      return;
    }

    this.isProcessing = true;
    this.errorMessage = '';
    this.successMessage = '';

    this.paymentService.cancelPayment(this.paymentId).subscribe({
      next: () => {
        this.successMessage = 'Pembayaran berhasil dibatalkan.';
        this.loadPayment();
        this.isProcessing = false;
      },
      error: (error) => {
        console.error('Cancel payment failed:', error);

        this.errorMessage =
          error.error?.message || 'Gagal membatalkan pembayaran.';

        this.isProcessing = false;
      },
    });
  }
}
