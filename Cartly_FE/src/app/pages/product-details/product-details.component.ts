import { CurrencyPipe } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { catchError, forkJoin, map, of, switchMap, tap } from 'rxjs';
import { Product } from '../../models/product.model';
import { Category } from '../../models/category.model';
import { ProductService } from '../../services/product.service';
import { CategoryService } from '../../services/category.service';
import { CartService } from '../../services/cart.service';
import { AuthService } from '../../../app/services/auth.service'
import { ProductCardComponent } from '../../shared/product-card/product-card.component';

@Component({
  selector: 'app-product-details',
  standalone: true,
  imports: [CurrencyPipe, ReactiveFormsModule, RouterLink, ProductCardComponent],
  templateUrl: './product-details.component.html',
  styleUrl: './product-details.component.css'
})
export class ProductDetailsComponent {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private productService = inject(ProductService);
  private categoryService = inject(CategoryService);
  private cartService = inject(CartService);
  private auth = inject(AuthService);

  private readonly apiUrl = 'https://localhost:7140';

  product = signal<Product | null>(null);
  categories = signal<Category[]>([]);
  related = signal<Product[]>([]);
  loading = signal(true);
  adding = signal(false);
  message = signal('');
  messageType = signal<'success' | 'danger'>('success');

  qty = new FormControl(1, { nonNullable: true });

  constructor() {
    this.route.paramMap
      .pipe(
        map((p) => Number(p.get('id'))),
        tap(() => {
          this.loading.set(true);
          this.message.set('');
        }),
        switchMap((id) =>
          forkJoin({
            product: this.productService.getProductById(id),
            categories: this.categoryService.getAllCategories(),
            featured: this.productService.getFeaturedProducts(),
          }).pipe(catchError(() => of(null)))
        ),
        takeUntilDestroyed()
      )
      .subscribe((res) => {
        if (!res || !res.product.status) {
          this.product.set(null);
        } else {
          this.product.set(res.product);
          this.categories.set(res.categories);
          this.related.set(
            res.featured.filter((p) => p.productId !== res.product.productId).slice(0, 4)
          );
          this.qty.setValidators([
            Validators.required,
            Validators.min(1),
            Validators.max(Math.max(res.product.stock, 1)),
          ]);
          this.qty.setValue(1);
        }
        this.loading.set(false);
      });
  }

  categoryName(id: number): string {
    return this.categories().find((c) => c.categoryId === id)?.name ?? '';
  }

  imageUrl(image: string): string {
    if (!image) return 'assets/images/placeholder.png';
    if (image.startsWith('http://') || image.startsWith('https://')) return image;
    if (image.startsWith('/uploads/')) return `${this.apiUrl}${image}`;
    return image;
  }

  get p() { return this.product(); }

  addToCart(): void {
    const p = this.product();
    if (!p || this.qty.invalid) return;

    if (!this.auth.isLoggedIn()) {
      this.router.navigate(['/login']);
      return;
    }

    this.adding.set(true);
    this.message.set('');

    this.cartService.addItem({ productId: p.productId, quantity: this.qty.value }).subscribe({
      next: () => {
        this.messageType.set('success');
        this.message.set('Added to cart.');
        this.adding.set(false);
      },
      error: (err) => {
        this.messageType.set('danger');
        this.message.set(err.error?.message ?? 'Unable to add to cart.');
        this.adding.set(false);
      },
    });
  }
}