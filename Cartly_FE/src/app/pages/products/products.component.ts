import { CurrencyPipe } from '@angular/common';
import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { debounceTime, distinctUntilChanged, forkJoin } from 'rxjs';
import { Product } from '../../models/product.model';
import { Category, ProductFilters } from '../../models/category.model';
import { ProductService } from '../../services/product.service';
import { CategoryService } from '../../services/category.service';
import { ProductCardComponent } from '../../shared/product-card/product-card.component';
import { ProductFiltersComponent } from './components/product-filters/product-filters.component';

type SortKey = 'featured' | 'priceAsc' | 'priceDesc' | 'newest';

@Component({
  selector: 'app-products',
  standalone: true,
  imports: [ReactiveFormsModule, CurrencyPipe, ProductCardComponent, ProductFiltersComponent],
  templateUrl: './products.component.html',
  styleUrl: './products.component.css'
})
export class ProductsComponent implements OnInit {
  private productService = inject(ProductService);
  private categoryService = inject(CategoryService);

  products = signal<Product[]>([]);
  categories = signal<Category[]>([]);
  loading = signal(true);
  error = signal('');

  searchCtrl = new FormControl('', { nonNullable: true });
  search = toSignal(
    this.searchCtrl.valueChanges.pipe(debounceTime(300), distinctUntilChanged()),
    { initialValue: '' }
  );

  sort = signal<SortKey>('featured');
  filters = signal<ProductFilters>({ categoryIds: [], maxPrice: 0, inStock: false, madeToOrder: false });

  maxLimit = computed(() => {
    const prices = this.products().map((p) => p.price);
    return prices.length ? Math.ceil(Math.max(...prices) / 1000) * 1000 : 0;
  });

  filtered = computed(() => {
    const f = this.filters();
    const q = this.search().trim().toLowerCase();

    let list = this.products().filter((p) => {
      if (q && !`${p.name} ${p.description}`.toLowerCase().includes(q)) return false;
      if (f.categoryIds.length && !f.categoryIds.includes(p.categoryId)) return false;
      if (p.price > f.maxPrice) return false;
      if (f.inStock !== f.madeToOrder) {
        if (f.inStock && p.stock <= 0) return false;
        if (f.madeToOrder && p.stock > 0) return false;
      }
      return true;
    });

    switch (this.sort()) {
      case 'priceAsc': list = [...list].sort((a, b) => a.price - b.price); break;
      case 'priceDesc': list = [...list].sort((a, b) => b.price - a.price); break;
      case 'newest': list = [...list].sort((a, b) => b.createdAt.localeCompare(a.createdAt)); break;
    }
    return list;
  });

  ngOnInit(): void {
    forkJoin({
      products: this.productService.getAllProducts(),
      categories: this.categoryService.getAllCategories(),
    }).subscribe({
      next: ({ products, categories }) => {
        this.products.set(products.filter((p) => p.status));
        this.categories.set(categories);
        this.resetFilters();
        this.loading.set(false);
      },
      error: () => {
        this.error.set('Unable to load products.');
        this.loading.set(false);
      },
    });
  }

  get f() { return this.filters(); }

  categoryName(id: number): string {
    return this.categories().find((c) => c.categoryId === id)?.name ?? '';
  }

  resetFilters(): void {
    this.filters.set({ categoryIds: [], maxPrice: this.maxLimit(), inStock: false, madeToOrder: false });
  }

  clearAll(): void {
    this.searchCtrl.setValue('');
    this.resetFilters();
  }

  onSort(event: Event): void {
    this.sort.set((event.target as HTMLSelectElement).value as SortKey);
  }

  removeCategory(id: number): void {
    this.filters.update((f) => ({ ...f, categoryIds: f.categoryIds.filter((x) => x !== id) }));
  }
  resetPrice(): void { this.filters.update((f) => ({ ...f, maxPrice: this.maxLimit() })); }
  clearStock(): void { this.filters.update((f) => ({ ...f, inStock: false })); }
  clearMadeToOrder(): void { this.filters.update((f) => ({ ...f, madeToOrder: false })); }
}