
import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';

import { ProductFilters } from '../models/category.model';
import { Product, ProductCreateRequest, ProductUpdateRequest } from '../models/product.model';

@Injectable({
    providedIn: 'root'
})
// Penghubung HTTP untuk katalog dan produk penjual; pencarian, filter, serta pengurutan dikerjakan backend.
export class ProductService {

    private http = inject(HttpClient);
    private apiUrl = 'https://localhost:7140/api/products';

    getAllProducts(): Observable<Product[]> {
        return this.http.get<Product[]>(this.apiUrl);
    }

    getMaxPrice(): Observable<number> {
        return this.http.get<number>(this.apiUrl + '/max-price');
    }

    // Mengubah pilihan filter menjadi query parameter. Satu kategori memakai /category/:id, selain itu memakai /search.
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

    // Mengambil produk milik penjual yang login, termasuk produk nonaktif untuk keperluan pengelolaan.
    getMyProducts(): Observable<Product[]> {
        return this.http.get<Product[]>(
            `${this.apiUrl}/mine`
        );
    }

    // Mengunggah file sebagai multipart; path gambar dari response digunakan pada request buat/edit produk.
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

    // Menggunakan endpoint khusus pemilik saat membuka formulir edit produk.
    getMyProductById(id: number): Observable<Product> {
        return this.http.get<Product>(
            `${this.apiUrl}/mine/${id}`
        );
    }

    // Meminta produk disembunyikan dari katalog; record tetap disimpan untuk referensi riwayat pesanan.
    unlistProduct(productId: number): Observable<void> {
        return this.http.delete<void>(
            `${this.apiUrl}/${productId}`
        );
    }
}
