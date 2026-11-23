
import {
  Component,
  DestroyRef,
  OnInit,
  inject
} from '@angular/core';

import {
  FormBuilder,
  ReactiveFormsModule,
  Validators
} from '@angular/forms';

import { CurrencyPipe } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { switchMap } from 'rxjs';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

import { ProductService } from '../../../services/product.service';
import { CategoryService } from '../../../services/category.service';
import { Category } from '../../../models/category.model';

@Component({
  selector: 'app-add-product',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    CurrencyPipe,
    RouterLink
  ],
  templateUrl: './add-product.component.html'
})
// Formulir tambah produk dengan pilihan kategori, validasi angka, dan pratinjau gambar lokal.
export class AddProductComponent implements OnInit {

  private fb = inject(FormBuilder);
  private productService = inject(ProductService);
  private categoryService = inject(CategoryService);
  private router = inject(Router);
  private destroyRef = inject(DestroyRef);

  categories: Category[] = [];
  selectedFile: File | null = null;
  imagePreview: string | null = null;

  isSaving = false;
  isLoadingCategories = true;
  errorMessage = '';

  productForm = this.fb.nonNullable.group({
    name: ['', [
      Validators.required,
      Validators.maxLength(150)
    ]],
    categoryId: [0, [
      Validators.required,
      Validators.min(1)
    ]],
    description: ['', [
      Validators.required,
      Validators.maxLength(500)
    ]],
    price: [0, [
      Validators.required,
      Validators.min(0.01)
    ]],
    stock: [0, [
      Validators.required,
      Validators.min(0),
      Validators.pattern(/^\d+$/)
    ]],
    weight: [0, [
      Validators.required,
      Validators.min(0.01)
    ]]
  });

  ngOnInit(): void {
    this.categoryService.getAllCategories()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: categories => {
          this.categories = categories;
          this.isLoadingCategories = false;
        },
        error: () => {
          this.errorMessage = 'Unable to load categories.';
          this.isLoadingCategories = false;
        }
      });
  }

  get selectedCategory(): string {
    const id = this.productForm.controls.categoryId.value;

    return this.categories.find(c => c.categoryId === id)
      ?.name ?? 'Category';
  }


  // Memeriksa format/ukuran gambar dan melepaskan URL blob lama untuk menghemat memori browser.
  onFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];

    console.log('File input triggered');
    console.log('Selected file:', file);

    if (!file) {
      return;
    }

    const validTypes = ['image/jpeg', 'image/png'];
    const maxSize = 5 * 1024 * 1024;

    // Memeriksa format dan ukuran file.
    if (!validTypes.includes(file.type) || file.size > maxSize) {
      this.errorMessage = 'Choose a JPG or PNG under 5 MB.';

      this.selectedFile = null;

      if (this.imagePreview) {
        URL.revokeObjectURL(this.imagePreview);
        this.imagePreview = null;
      }

      input.value = '';
      return;
    }

    // Membersihkan pratinjau sebelumnya.
    if (this.imagePreview) {
      URL.revokeObjectURL(this.imagePreview);
    }

    this.selectedFile = file;

    this.imagePreview = URL.createObjectURL(file);

    this.errorMessage = '';

    console.log('Selected file stored:', this.selectedFile.name);
    console.log('Preview URL:', this.imagePreview);
  }


  // Memvalidasi formulir, mengunggah gambar, lalu membuat produk menggunakan path gambar dari response.
  onSubmit(): void {
    if (this.isSaving) return;

    if (this.productForm.invalid || !this.selectedFile) {
      this.productForm.markAllAsTouched();

      if (!this.selectedFile) {
        this.errorMessage = 'Please select a product photo.';
      }
      return;
    }

    this.isSaving = true;
    this.errorMessage = '';

    const values = this.productForm.getRawValue();

    this.productService.uploadProductImage(this.selectedFile)
      .pipe(
        switchMap(response =>
          this.productService.createProduct({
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
          this.errorMessage =
            error.error?.message ??
            'Unable to publish product.';
        }
      });
  }

  // Melepaskan URL pratinjau sementara saat pengguna meninggalkan halaman.
  ngOnDestroy(): void {
    if (this.imagePreview) {
      URL.revokeObjectURL(this.imagePreview);
    }
  }
}
