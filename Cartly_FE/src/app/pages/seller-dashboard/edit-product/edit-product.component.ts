
import {
  Component,
  DestroyRef,
  OnInit,
  OnDestroy,
  inject
} from '@angular/core';

import {
  FormBuilder,
  ReactiveFormsModule,
  Validators
} from '@angular/forms';

import { CurrencyPipe } from '@angular/common';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { forkJoin, of, switchMap } from 'rxjs';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

import { ProductService } from '../../../services/product.service';
import { CategoryService } from '../../../services/category.service';
import { Product } from '../../../models/product.model';
import { Category } from '../../../models/category.model';

@Component({
  selector: 'app-edit-product',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    CurrencyPipe,
    RouterLink
  ],
  templateUrl: './edit-product.component.html',
  styleUrl: './edit-product.component.css'

})
// Mengedit produk milik penjual, termasuk foto pengganti opsional dan status aktif/nonaktif.
export class EditProductComponent implements OnInit, OnDestroy {

  private fb = inject(FormBuilder);
  private productService = inject(ProductService);
  private categoryService = inject(CategoryService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private destroyRef = inject(DestroyRef);

  productId = Number(this.route.snapshot.paramMap.get('id'));

  product: Product | null = null;
  categories: Category[] = [];

  selectedFile: File | null = null;
  imagePreview: string | null = null;

  isLoading = true;
  isSaving = false;
  errorMessage = '';

  private readonly apiUrl = 'https://localhost:7140';

  productForm = this.fb.nonNullable.group({
    name: ['', [
      Validators.required,
      Validators.maxLength(150)
    ]],
    description: ['', [
      Validators.required,
      Validators.maxLength(500)
    ]],
    price: [0, [
      Validators.required,
      Validators.min(0.01)
    ]],
    weight: [0, [
      Validators.required,
      Validators.min(0.01)
    ]],
    stock: [0, [
      Validators.required,
      Validators.min(0),
      Validators.pattern(/^\d+$/)
    ]],
    status: [true]
  });

  ngOnInit(): void {
    this.loadProduct();
  }

  // Memeriksa ID dari URL dan mengambil produk milik pengguna beserta kategori sebelum mengisi formulir.
  loadProduct(): void {
    if (!Number.isSafeInteger(this.productId) || this.productId <= 0) {
      this.errorMessage = 'Invalid product ID.';
      this.isLoading = false;
      return;
    }

    this.isLoading = true;
    this.errorMessage = '';

    forkJoin({
      product: this.productService.getMyProductById(this.productId),
      categories: this.categoryService.getAllCategories()
    })
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: ({ product, categories }) => {
          this.product = product;
          this.categories = categories;
          console.log('Product loaded:', product);
          console.log('Weight from API:', product.weight);
          this.productForm.patchValue({
            name: product.name,
            description: product.description,
            price: product.price,
            weight: product.weight,
            stock: product.stock,
            status: product.status
          });

          console.log(
            'Weight in form:',
            this.productForm.controls.weight.value
          );

          this.imagePreview = this.resolveImageUrl(product.image);
          this.isLoading = false;
        },
        error: error => {
          this.errorMessage =
            error.error?.message ?? 'Unable to load product.';
          this.isLoading = false;
        }
      });
  }

  get categoryName(): string {
    if (!this.product) return 'Category';

    return this.categories.find(
      c => c.categoryId === this.product!.categoryId
    )?.name ?? 'Category';
  }

  resolveImageUrl(image: string): string {
    if (!image) return '';

    if (image.startsWith('http://') ||
      image.startsWith('https://') ||
      image.startsWith('blob:')) {
      return image;
    }

    if (image.startsWith('/uploads/')) {
      return `${this.apiUrl}${image}`;
    }

    return image;
  }

  onFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];

    if (!file) return;

    const validTypes = ['image/jpeg', 'image/png'];
    const maxSize = 5 * 1024 * 1024;

    if (!validTypes.includes(file.type) || file.size > maxSize) {
      this.errorMessage = 'Choose a JPG or PNG under 5 MB.';
      input.value = '';
      return;
    }

    this.releasePreview();

    this.selectedFile = file;
    this.imagePreview = URL.createObjectURL(file);
    this.errorMessage = '';
  }

  // Menyimpan perubahan setelah mengunggah foto pengganti jika pengguna memilih foto baru.
  onSubmit(): void {
    if (this.isSaving || this.isLoading || !this.product) return;

    if (this.productForm.invalid) {
      this.productForm.markAllAsTouched();
      return;
    }

    this.isSaving = true;
    this.errorMessage = '';

    const values = this.productForm.getRawValue();

    // Mempertahankan gambar lama jika tidak ada gambar pengganti.
    const imageRequest$ = this.selectedFile
      ? this.productService.uploadProductImage(this.selectedFile)
      : of({ image: this.product.image });

    imageRequest$
      .pipe(
        switchMap(response =>
          this.productService.updateProduct(this.productId, {
            ...values,
            image: response.image
          })
        ),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe({
        next: () => {
          this.isSaving = false;
          this.router.navigate(['/sell/products']);
        },
        error: error => {
          this.isSaving = false;

          if (error.status === 403) {
            this.errorMessage =
              'You cannot edit a product owned by another seller.';
          } else {
            this.errorMessage =
              error.error?.message ?? 'Unable to update product.';
          }
        }
      });
  }

  // Melepaskan hanya pratinjau blob lokal; URL HTTP gambar tersimpan tidak perlu dibersihkan.
  private releasePreview(): void {
    if (this.imagePreview?.startsWith('blob:')) {
      URL.revokeObjectURL(this.imagePreview);
    }
  }

  ngOnDestroy(): void {
    this.releasePreview();
  }
}
