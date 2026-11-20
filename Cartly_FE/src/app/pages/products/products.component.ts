import { AsyncPipe, CurrencyPipe, NgFor, NgIf } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import {
  BehaviorSubject, combineLatest, debounceTime, distinctUntilChanged,
  forkJoin, map, startWith, Observable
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
export class ProductsComponent implements OnInit {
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
  private search$ = this.searchCtrl.valueChanges.pipe(
    debounceTime(300),
    distinctUntilChanged(),
    startWith('')
  );

  maxLimit$ = this.products$.pipe(
    map((items) => {
      const prices = items.map((p) => p.price);
      return prices.length ? Math.ceil(Math.max(...prices) / 1000) * 1000 : 0;
    })
  );

  vm$: Observable<ViewModel> = combineLatest([
    this.products$, this.filters$, this.search$, this.sort$, this.maxLimit$
  ]).pipe(
    map(([products, f, search, sort, maxLimit]) => {
      const q = search.trim().toLowerCase();

      let list = products.filter((p) => {
        if (q && !`${p.name} ${p.description}`.toLowerCase().includes(q)) return false;
        if (f.categoryIds.length && !f.categoryIds.includes(p.categoryId)) return false;
        if (p.price > f.maxPrice) return false;
        if (f.inStock !== f.madeToOrder) {
          if (f.inStock && p.stock <= 0) return false;
          if (f.madeToOrder && p.stock > 0) return false;
        }
        return true;
      });

      switch (sort) {
        case 'priceAsc': list = [...list].sort((a, b) => a.price - b.price); break;
        case 'priceDesc': list = [...list].sort((a, b) => b.price - a.price); break;
        case 'newest': list = [...list].sort((a, b) => b.createdAt.localeCompare(a.createdAt)); break;
      }
      return { list, filters: f, maxLimit };
    })
  );

  ngOnInit(): void {
    forkJoin({
      products: this.productService.getAllProducts(),
      categories: this.categoryService.getAllCategories(),
    }).subscribe({
      next: ({ products, categories }) => {
        const active = products.filter((p) => p.status);
        this.categories = categories;
        this.products$.next(active);
        this.resetFilters();
        this.loading = false;
      },
      error: () => {
        this.error = 'Unable to load products.';
        this.loading = false;
      },
    });
  }

  private currentMax(): number {
    const prices = this.products$.value.map((p) => p.price);
    return prices.length ? Math.ceil(Math.max(...prices) / 1000) * 1000 : 0;
  }

  categoryName(id: number): string {
    return this.categories.find((c) => c.categoryId === id)?.name ?? '';
  }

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