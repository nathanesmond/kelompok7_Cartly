import { AsyncPipe, CurrencyPipe, NgFor, NgIf } from '@angular/common';
import { Component, DestroyRef, OnInit, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import {
  BehaviorSubject, combineLatest, debounceTime, distinctUntilChanged,
  forkJoin, map, startWith, Observable, switchMap, catchError, of
} from 'rxjs';
import { Product } from '../../models/product.model';
import { Category, ProductFilters } from '../../models/category.model';
import { ProductService } from '../../services/product.service';
import { CategoryService } from '../../services/category.service';
import { ProductCardComponent } from '../../shared/product-card/product-card.component';
import { ProductFiltersComponent } from './components/product-filters/product-filters.component';

type SortKey = 'featured' | 'priceAsc' | 'priceDesc' | 'newest';

interface ViewModel {
  list: Product[];
  filters: ProductFilters;
  maxLimit: number;
}

@Component({
  selector: 'app-products',
  standalone: true,
  imports: [ReactiveFormsModule, CurrencyPipe, AsyncPipe, NgIf, NgFor, ProductCardComponent, ProductFiltersComponent],
  templateUrl: './products.component.html',
  styleUrl: './products.component.css'
})
// Menghubungkan kontrol katalog dengan pencarian backend dan menyiapkan view model untuk template.
export class ProductsComponent implements OnInit {
  private destroyRef = inject(DestroyRef);
  private maxLimit = 0;
  private productService = inject(ProductService);
  private categoryService = inject(CategoryService);
  trackById(_: number, p: Product): number { return p.productId; }

  categories: Category[] = [];
  loading = true;
  error = '';

  private products$ = new BehaviorSubject<Product[]>([]);
  private sort$ = new BehaviorSubject<SortKey>('featured');
  filters$ = new BehaviorSubject<ProductFilters>({
    categoryIds: [], maxPrice: 0, inStock: false, madeToOrder: false
  });

  searchCtrl = new FormControl('', { nonNullable: true });
  // Menunggu 300 ms setelah mengetik dan mengabaikan teks yang sama untuk mengurangi request berulang.
  private search$ = this.searchCtrl.valueChanges.pipe(
    debounceTime(300),
    distinctUntilChanged(),
    startWith('')
  );

  // Menggabungkan hasil terbaru dan pilihan filter untuk async pipe; tidak melakukan pencarian produk secara lokal.
  vm$: Observable<ViewModel> = combineLatest([
    this.products$, this.filters$
  ]).pipe(map(([list, filters]) => ({ list, filters, maxLimit: this.maxLimit })));

  // Memuat kategori dan batas harga, lalu menghubungkan perubahan kata kunci, filter, dan urutan ke API.
  ngOnInit(): void {
    forkJoin({
      maxPrice: this.productService.getMaxPrice(),
      categories: this.categoryService.getAllCategories(),
    }).pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: ({ maxPrice, categories }) => {
        this.categories = categories;
        this.maxLimit = Math.ceil(maxPrice / 1000) * 1000;
        this.resetFilters();
        combineLatest([this.filters$, this.search$, this.sort$]).pipe(
          // Berhenti berlangganan pencarian lama saat pilihan berubah agar response lama tidak menimpa hasil terbaru.
          switchMap(([filters, search, sort]) => {
            this.loading = true;
            this.error = '';
            return this.productService.searchProducts(search, filters, sort).pipe(
              catchError(() => {
                this.error = 'Unable to load products.';
                return of([] as Product[]);
              })
            );
          }),
          takeUntilDestroyed(this.destroyRef)
        ).subscribe(products => {
          this.products$.next(products);
          this.loading = false;
        });
      },
      error: () => {
        this.error = 'Unable to load products.';
        this.loading = false;
      }
    });
  }

  private currentMax(): number { return this.maxLimit; }

  categoryName(id: number): string {
    return this.categories.find((c) => c.categoryId === id)?.name ?? '';
  }

  // Mengembalikan filter ke nilai awal menggunakan harga maksimum katalog dari API.
  resetFilters(): void {
    this.filters$.next({ categoryIds: [], maxPrice: this.currentMax(), inStock: false, madeToOrder: false });
  }

  clearAll(): void {
    this.searchCtrl.setValue('');
    this.resetFilters();
  }

  onFiltersChange(f: ProductFilters): void { this.filters$.next(f); }

  onSort(event: Event): void {
    this.sort$.next((event.target as HTMLSelectElement).value as SortKey);
  }

  removeCategory(id: number): void {
    const f = this.filters$.value;
    this.filters$.next({ ...f, categoryIds: f.categoryIds.filter((x) => x !== id) });
  }
  resetPrice(): void { this.filters$.next({ ...this.filters$.value, maxPrice: this.currentMax() }); }
  clearStock(): void { this.filters$.next({ ...this.filters$.value, inStock: false }); }
  clearMadeToOrder(): void { this.filters$.next({ ...this.filters$.value, madeToOrder: false }); }
}