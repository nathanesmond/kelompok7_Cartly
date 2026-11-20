
import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

import { Product, ProductCreateRequest, ProductUpdateRequest } from '../models/product.model';

@Injectable({
    providedIn: 'root'
})
export class ProductService {

    private http = inject(HttpClient);

    // Replace with your ASP.NET Core backend URL
    private apiUrl = 'https://localhost:7140/api/products';

    getAllProducts(): Observable<Product[]> {
        return this.http.get<Product[]>(this.apiUrl);
    }

    getFeaturedProducts(): Observable<Product[]> {
        return this.http.get<Product[]>(`${this.apiUrl}/featured`);
    }

    getMyProducts(): Observable<Product[]> {
        return this.http.get<Product[]>(
            `${this.apiUrl}/mine`
        );
    }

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

    getMyProductById(id: number): Observable<Product> {
        return this.http.get<Product>(
            `${this.apiUrl}/mine/${id}`
        );
    }

    unlistProduct(productId: number): Observable<void> {
        return this.http.delete<void>(
            `${this.apiUrl}/${productId}`
        );
    }
}
