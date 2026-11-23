// Memuat produk unggulan dari backend dan menampilkannya melalui kartu produk yang dapat digunakan ulang.

import { Component, inject, OnInit } from '@angular/core';
import { Product } from '../../../../models/product.model';
import { ProductCardComponent } from '../../../../shared/product-card/product-card.component';
import { RouterLink } from '@angular/router';
import { ProductService } from '../../../../services/product.service';
@Component({
  selector: 'app-featured-products',
  standalone: true,
  imports: [RouterLink, ProductCardComponent],
  templateUrl: './featured-products.component.html',
  styleUrl: './featured-products.component.css'
})
export class FeaturedProductsComponent implements OnInit {
  private productService = inject(ProductService)
  featuredProducts: Product[] = [];

  isLoading = true;
  errorMessage = '';

  ngOnInit(): void {
    this.loadFeaturedProducts();
  }

  loadFeaturedProducts(): void {
    this.isLoading = true;
    this.errorMessage = '';

    this.productService.getFeaturedProducts().subscribe({
      next: (products) => {
        this.featuredProducts = products;
        this.isLoading = false;
      },
      error: (error) => {
        console.error('Failed to load featured products:', error);
        this.errorMessage = 'Unable to load featured products.';
        this.isLoading = false;
      }
    });
  }
}
