// Static home-page category illustrations link to the catalog; actual filter categories come from the API.

import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
interface CategoryTile {
  name: string,
  image: string
}

@Component({
  selector: 'app-category-section',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './category-section.component.html',
  styleUrl: './category-section.component.css'
})
export class CategorySectionComponent {
  categories: CategoryTile[] = [
    {
      name: 'Tableware',
      image: '/images/categories/tableware.jpg'
    },
    {
      name: 'Lighting',
      image: '/images/categories/lighting.jpg'
    },
    {
      name: 'Textiles',
      image: '/images/categories/textiles.jpg'
    }
  ];
}
