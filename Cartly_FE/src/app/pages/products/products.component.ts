import { AsyncPipe, CurrencyPipe, NgFor, NgIf } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import {
  BehaviorSubject, ReplaySubject, Observable, combineLatest, forkJoin, of,
  catchError, debounceTime, distinctUntilChanged, map, startWith, switchMap
} from 'rxjs';
import { Product } from '../../models/product.model';
import { Category, ProductFilters } from '../../models/category.model';
import { ProductService } from '../../services/product.service';
import { CategoryService } from '../../services/category.service';
import { ProductCardComponent } from '../../shared/product-card/product-card.component';
import { ProductFiltersComponent } from './components/product-filters/product-filters.component';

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

  categories: Category[] = [];
  loading = true;
  error = '';
  maxLimit = 0;
  filters: ProductFilters = { categoryIds: [], maxPrice: 0, inStock: false, madeToOrder: false };

  private ready$ = new ReplaySubject<void>(1);
  private filters$ = new BehaviorSubject<ProductFilters>(this.filters);
  private sort$ = new BehaviorSubject<string>('featured');

  searchCtrl = new FormControl('', { nonNullable: true });
  private search$ = this.searchCtrl.valueChanges.pipe(
    debounceTime(300),
    distinctUntilChanged(),
    startWith('')
  );

  products$: Observable<Product[]> = this.ready$.pipe(
    switchMap(() =>
      combineLatest([this.filters$, this.search$, this.sort$]).pipe(
        debounceTime(150),
        switchMap(([f, search, sort]) =>
          this.productService
            .getProducts({
              search,
              sort,
              categoryIds: f.categoryIds,
              maxPrice: f.maxPrice < this.maxLimit ? f.maxPrice : null,
              inStock: f.inStock,
              madeToOrder: f.madeToOrder,
            })
            .pipe(catchError(() => of([] as Product[])))
        )
      )
    )
  );

  ngOnInit(): void {
    forkJoin({
      max: this.productService.getMaxPrice(),
      categories: this.categoryService.getAllCategories(),
    }).subscribe({
      next: ({ max, categories }) => {
        this.categories = categories;
        this.maxLimit = Math.ceil(max / 1000) * 1000;
        this.resetFilters();
        this.loading = false;
        this.ready$.next();
      },
      error: () => {
        this.error = 'Unable to load products.';
        this.loading = false;
      },
    });
  }

  categoryName(id: number): string {
    return this.categories.find((c) => c.categoryId === id)?.name ?? '';
  }

  trackById(_: number, p: Product): number { return p.productId; }

  private setFilters(f: ProductFilters): void {
    this.filters = f;
    this.filters$.next(f);
  }

  onFiltersChange(f: ProductFilters): void { this.setFilters(f); }

  resetFilters(): void {
    this.setFilters({ categoryIds: [], maxPrice: this.maxLimit, inStock: false, madeToOrder: false });
  }

  clearAll(): void {
    this.searchCtrl.setValue('');
    this.resetFilters();
  }

  onSort(event: Event): void {
    this.sort$.next((event.target as HTMLSelectElement).value);
  }

  removeCategory(id: number): void {
    this.setFilters({ ...this.filters, categoryIds: this.filters.categoryIds.filter((x) => x !== id) });
  }
  resetPrice(): void { this.setFilters({ ...this.filters, maxPrice: this.maxLimit }); }
  clearStock(): void { this.setFilters({ ...this.filters, inStock: false }); }
  clearMadeToOrder(): void { this.setFilters({ ...this.filters, madeToOrder: false }); }
}