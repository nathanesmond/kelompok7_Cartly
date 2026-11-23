
import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';

import { ProductFilters } from '../models/category.model';
import { Product, ProductCreateRequest, ProductUpdateRequest } from '../models/product.model';

@Injectable({
    providedIn: 'root'
})
// HTTP bridge for catalog browsing and seller listings. Filtering and sorting are performed by the backend.
export class ProductService {

    private http = inject(HttpClient);
    private apiUrl = 'https://localhost:7140/api/products';

    getAllProducts(): Observable<Product[]> {
        return this.http.get<Product[]>(this.apiUrl);
    }

    getMaxPrice(): Observable<number> {
        return this.http.get<number>(this.apiUrl + '/max-price');
    }

    // Serialize filter selections as query parameters. One category uses /category/:id; other searches use /search.
    searchProducts(keyword: string, filters: ProductFilters, sort: string): Observable<Product[]> {
        let params = new HttpParams()
            .set('keyword', keyword.trim())
            .set('maxPrice', filters.maxPrice)
            .set('inStock', filters.inStock)
            .set('madeToOrder', filters.madeToOrder)
            .set('sort', sort);
        for (const id of filters.categoryIds) params = params.append('categoryIds', id);
        const path = filters.categoryIds.length === 1
            ? '/category/' + filters.categoryIds[0] : '/search';
        return this.http.get<Product[]>(this.apiUrl + path, { params });
    }

    getFeaturedProducts(): Observable<Product[]> {
        return this.http.get<Product[]>(`${this.apiUrl}/featured`);
    }

    // Load the authenticated seller listings, including unlisted products for management.
    getMyProducts(): Observable<Product[]> {
        return this.http.get<Product[]>(
            `${this.apiUrl}/mine`
        );
    }

    // Upload a multipart file first; the returned image path is included in create/update requests.
    uploadProductImage(file: File): Observable<{ image: string }> {
        const formData = new FormData();
        formData.append('file', file);

        return this.http.post<{ image: string }>(
            `${this.apiUrl}/upload-image`,
            formData
        );
    }

    createProduct(
        request: ProductCreateRequest
    ): Observable<Product> {
        return this.http.post<Product>(
            this.apiUrl,
            request
        );
    }

    getProductById(id: number): Observable<Product> {
        return this.http.get<Product>(
            `${this.apiUrl}/${id}`
        );
    }

    updateProduct(
        id: number,
        request: ProductUpdateRequest
    ): Observable<ProductUpdateRequest> {

        return this.http.put<ProductUpdateRequest>(
            `${this.apiUrl}/${id}`,
            request
        );
    }

    // Use the owner-scoped endpoint when opening a seller edit form.
    getMyProductById(id: number): Observable<Product> {
        return this.http.get<Product>(
            `${this.apiUrl}/mine/${id}`
        );
    }

    // Request soft removal from public listings; the backend keeps the product record for order history.
    unlistProduct(productId: number): Observable<void> {
        return this.http.delete<void>(
            `${this.apiUrl}/${productId}`
        );
    }
}
