import { Component } from '@angular/core';
import { Product } from '../../../../models/product.model';
import { ProductCardComponent } from '../../../../shared/product-card/product-card.component';
import { RouterLink } from '@angular/router';
@Component({
  selector: 'app-featured-products',
  standalone: true,
  imports: [RouterLink, ProductCardComponent],
  templateUrl: './featured-products.component.html',
  styleUrl: './featured-products.component.css'
})
export class FeaturedProductsComponent {
  featuredProducts: Product[] = [
    {
      productId: 1,
      categoryId: 1,
      name: 'Ember Carafe',
      description: 'Handcrafted amber glass carafe',
      price: 480000,
      stock: 12,
      image: '/images/products/ember-carafe.jpg',
      status: true,
      createdAt: '2026-11-19T00:00:00Z'
    },
    {
      productId: 2,
      categoryId: 2,
      name: 'Nocturne Lamp',
      description: 'Modern sculptural table lamp',
      price: 1420000,
      stock: 8,
      image: '/images/products/nocturne-lamp.jpg',
      status: true,
      createdAt: '2026-11-19T00:00:00Z'
    },
    {
      productId: 3,
      categoryId: 3,
      name: 'Linen Throw',
      description: 'Soft natural linen throw',
      price: 960000,
      stock: 15,
      image: '/images/products/linen-throw.jpg',
      status: true,
      createdAt: '2026-11-19T00:00:00Z'
    },
    {
      productId: 4,
      categoryId: 1,
      name: 'Oak Serving Tray',
      description: 'Solid oak serving tray',
      price: 640000,
      stock: 6,
      image: '/images/products/oak-tray.jpg',
      status: true,
      createdAt: '2026-11-19T00:00:00Z'
    }
  ];
}
