// Kartu katalog yang menerima data produk dari komponen induk dan melengkapi URL gambar untuk ditampilkan.

import { CurrencyPipe } from '@angular/common';
import { Component, Input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Product } from '../../models/product.model';

@Component({
  selector: 'app-product-card',
  standalone: true,
  imports: [RouterLink, CurrencyPipe],
  templateUrl: './product-card.component.html',
  styleUrl: './product-card.component.css'
})
export class ProductCardComponent {
  @Input({ required: true }) product!: Product;
  @Input() categoryName = '';


  private readonly apiUrl = 'https://localhost:7140';

  imageUrl(image: string): string {
    if (!image) {
      return 'assets/images/placeholder.png';
    }

    // URL sudah lengkap dan dapat langsung digunakan.
    if (image.startsWith('http://') || image.startsWith('https://')) {
      return image;
    }

    // Gambar yang diunggah melalui backend ASP.NET Core.
    if (image.startsWith('/uploads/')) {
      return `${this.apiUrl}${image}`;
    }

    // Gambar lokal pada aplikasi Angular.
    return image;
  }
}
