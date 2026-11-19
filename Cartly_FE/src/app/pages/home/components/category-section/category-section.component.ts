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
      image: '/images/categories/tableware.png'
    },
    {
      name: 'Lighting',
      image: '/images/categories/lighting.png'
    },
    {
      name: 'Textiles',
      image: '/images/categories/textiles.png'
    }
  ];
}
