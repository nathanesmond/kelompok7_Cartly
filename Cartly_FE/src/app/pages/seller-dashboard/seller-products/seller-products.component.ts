
import { Component, inject, OnInit } from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { RouterLink } from '@angular/router';

import { Product } from '../../../models/product.model';
import { ProductService } from '../../../services/product.service';

@Component({
  selector: 'app-seller-products',
  standalone: true,
  imports: [CurrencyPipe, RouterLink],
  templateUrl: './seller-products.component.html'
})
// Daftar produk penjual dengan tautan edit dan tindakan menonaktifkan produk setelah konfirmasi.
export class SellerProductsComponent implements OnInit {

  private productService = inject(ProductService);

  products: Product[] = [];
  isLoading = true;
  errorMessage = '';
  successMessage = '';
  processingId: number | null = null;

  ngOnInit(): void {
    this.loadProducts();
  }

  loadProducts(): void {
    this.isLoading = true;
    this.errorMessage = '';

    this.productService.getMyProducts().subscribe({
      next: products => {
        this.products = products;
        this.isLoading = false;
      },
      error: () => {
        this.errorMessage = 'Unable to load your products.';
        this.isLoading = false;
      }
    });
  }

  private readonly backendUrl = 'https://localhost:7140';

  imageUrl(image: string): string {
    if (!image) return '';

    // URL sudah lengkap dan dapat langsung digunakan.
    if (image.startsWith('http://') ||
      image.startsWith('https://')) {
      return image;
    }

    // Gambar yang diunggah melalui backend ASP.NET Core.
    if (image.startsWith('/uploads/')) {
      return `${this.backendUrl}${image}`;
    }

    // Gambar di folder public/images Angular.
    return image;
  }

  // Meminta konfirmasi, mencegah request ganda, dan memperbarui daftar setelah backend menonaktifkan produk.
  unlistProduct(product: Product): void {
    if (this.processingId !== null || !product.status) return;

    if (!window.confirm(`Unlist "${product.name}"?`)) {
      return;
    }

    this.processingId = product.productId;
    this.errorMessage = '';
    this.successMessage = '';

    this.productService.unlistProduct(product.productId)
      .subscribe({
        next: () => {
          this.processingId = null;
          this.successMessage = 'Product unlisted successfully.';
          this.loadProducts();
        },
        error: error => {
          this.processingId = null;
          this.errorMessage =
            error.error?.message ?? 'Unable to unlist product.';
        }
      });
  }
}
