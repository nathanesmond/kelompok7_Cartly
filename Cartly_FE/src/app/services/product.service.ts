import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, map } from 'rxjs';

import {
  Product,
  ProductCreateRequest,
  ProductQuery,
  ProductUpdateRequest,
} from '../models/product.model';

@Injectable({
  providedIn: 'root',
})
export class ProductService {
  private http = inject(HttpClient);
  private apiUrl = 'https://localhost:7140/api/products';

  getProducts(q: ProductQuery): Observable<Product[]> {
    let params = new HttpParams().set('sort', q.sort);

    if (q.search.trim()) params = params.set('search', q.search.trim());
    q.categoryIds.forEach((id) => (params = params.append('categoryIds', id)));
    if (q.maxPrice !== null) params = params.set('maxPrice', q.maxPrice);
    if (q.inStock) params = params.set('inStock', true);
    if (q.madeToOrder) params = params.set('madeToOrder', true);

    return this.http.get<Product[]>(this.apiUrl, { params });
  }

  getMaxPrice(): Observable<number> {
    return this.http
      .get<{ maxPrice: number }>(`${this.apiUrl}/price-range`)
      .pipe(map((r) => r.maxPrice));
  }

  getFeaturedProducts(): Observable<Product[]> {
    return this.http.get<Product[]>(`${this.apiUrl}/featured`);
  }

  getMyProducts(): Observable<Product[]> {
    return this.http.get<Product[]>(`${this.apiUrl}/mine`);
  }

  uploadProductImage(file: File): Observable<{ image: string }> {
    const formData = new FormData();
    formData.append('file', file);

    return this.http.post<{ image: string }>(
      `${this.apiUrl}/upload-image`,
      formData,
    );
  }

  createProduct(request: ProductCreateRequest): Observable<Product> {
    return this.http.post<Product>(this.apiUrl, request);
  }

  getProductById(id: number): Observable<Product> {
    return this.http.get<Product>(`${this.apiUrl}/${id}`);
  }

  updateProduct(
    id: number,
    request: ProductUpdateRequest,
  ): Observable<ProductUpdateRequest> {
    return this.http.put<ProductUpdateRequest>(`${this.apiUrl}/${id}`, request);
  }

  getMyProductById(id: number): Observable<Product> {
    return this.http.get<Product>(`${this.apiUrl}/mine/${id}`);
  }

  unlistProduct(productId: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${productId}`);
  }
}
