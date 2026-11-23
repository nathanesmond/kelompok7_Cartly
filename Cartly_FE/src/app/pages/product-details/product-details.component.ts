import { CurrencyPipe, NgFor, NgIf, NgClass } from '@angular/common';
import { Component, inject, OnInit } from '@angular/core';
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { catchError, forkJoin, map, of, switchMap, tap } from 'rxjs';
import { Product } from '../../models/product.model';
import { Category } from '../../models/category.model';
import { ProductService } from '../../services/product.service';
import { CategoryService } from '../../services/category.service';
import { CartService } from '../../services/cart.service';
import { AuthService } from '../../../app/services/auth.service';
import { ProductCardComponent } from '../../shared/product-card/product-card.component';

@Component({
  selector: 'app-product-details',
  standalone: true,
  imports: [CurrencyPipe, NgIf, NgFor, NgClass, ReactiveFormsModule, RouterLink, ProductCardComponent],
  templateUrl: './product-details.component.html',
  styleUrl: './product-details.component.css'
})
// Menampilkan detail produk, produk unggulan lain, batas jumlah berdasarkan stok, dan tombol tambah ke keranjang.
export class ProductDetailsComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private productService = inject(ProductService);
  private categoryService = inject(CategoryService);
  private cartService = inject(CartService);
  private auth = inject(AuthService);

  private readonly apiUrl = 'https://localhost:7140';

  product: Product | null = null;
  categories: Category[] = [];
  related: Product[] = [];
  loading = true;
  adding = false;
  message = '';
  messageType: 'success' | 'danger' = 'success';

  qty = new FormControl(1, { nonNullable: true });

  // Merespons perubahan ID pada URL, memuat data, lalu menyesuaikan validasi jumlah dengan stok produk.
  ngOnInit(): void {
    this.route.paramMap
      .pipe(
        map((p) => Number(p.get('id'))),
        tap(() => {
          this.loading = true;
          this.message = '';
        }),
        switchMap((id) =>
          forkJoin({
            product: this.productService.getProductById(id),
            categories: this.categoryService.getAllCategories(),
            featured: this.productService.getFeaturedProducts(),
          }).pipe(catchError(() => of(null)))
        )
      )
      .subscribe((res) => {
        if (!res || !res.product.status) {
          this.product = null;
        } else {
          this.product = res.product;
          this.categories = res.categories;
          this.related = res.featured
            .filter((p) => p.productId !== res.product.productId)
            .slice(0, 4);
          this.qty.setValidators([
            Validators.required,
            Validators.min(1),
            Validators.max(Math.max(res.product.stock, 1)),
          ]);
          this.qty.setValue(1);
        }
        this.loading = false;
      });
  }

  categoryName(id: number): string {
    return this.categories.find((c) => c.categoryId === id)?.name ?? '';
  }

  imageUrl(image: string): string {
    if (!image) return 'assets/images/placeholder.png';
    if (image.startsWith('http://') || image.startsWith('https://')) return image;
    if (image.startsWith('/uploads/')) return `${this.apiUrl}${image}`;
    return image;
  }

  // Mengenali produk milik pengguna agar tampilan mencegah penjual memasukkan produknya sendiri ke keranjang.
  isOwnProduct(): boolean {
  const user = this.auth.getCurrentUser();

  return !!user && this.product?.userId === user.userId;
}

  // Memvalidasi pilihan, mengarahkan tamu ke login, lalu mengirim jumlah yang dipilih ke API keranjang.
  addToCart(): void {
    const p = this.product;
    if (!p || this.qty.invalid || this.isOwnProduct()) return;

    if (!this.auth.isLoggedIn()) {
      this.router.navigate(['/login']);
      return;
    }

    this.adding = true;
    this.message = '';

    this.cartService.addItem({ productId: p.productId, quantity: this.qty.value }).subscribe({
      next: () => {
        this.messageType = 'success';
        this.message = 'Added to cart.';
        this.adding = false;
      },
      error: (err) => {
        this.messageType = 'danger';
        this.message = err.error?.message ?? 'Unable to add to cart.';
        this.adding = false;
      },
    });
  }
}