// Present category, price, and availability controls. Emit updated selections to ProductsComponent, which queries the backend.

import { CurrencyPipe, NgFor } from '@angular/common';
import { Component, EventEmitter, Input, Output } from '@angular/core';
import { Category, ProductFilters } from '../../../../models/category.model';

@Component({
  selector: 'app-product-filters',
  standalone: true,
  imports: [CurrencyPipe, NgFor],
  templateUrl: './product-filters.component.html',
  styleUrl: './product-filters.component.css'
})
export class ProductFiltersComponent {
  @Input({ required: true }) categories: Category[] = [];
  @Input({ required: true }) filters!: ProductFilters;
  @Input() maxLimit = 0;

  @Output() filtersChange = new EventEmitter<ProductFilters>();
  @Output() reset = new EventEmitter<void>();

  toggleCategory(id: number): void {
    const ids = this.filters.categoryIds.includes(id)
      ? this.filters.categoryIds.filter((x) => x !== id)
      : [...this.filters.categoryIds, id];
    this.filtersChange.emit({ ...this.filters, categoryIds: ids });
  }

  setMaxPrice(event: Event): void {
    const value = +(event.target as HTMLInputElement).value;
    this.filtersChange.emit({ ...this.filters, maxPrice: value });
  }

  toggle(key: 'inStock' | 'madeToOrder'): void {
    this.filtersChange.emit({ ...this.filters, [key]: !this.filters[key] });
  }
}