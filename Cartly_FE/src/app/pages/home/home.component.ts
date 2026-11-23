// Compose the home page from hero, category, featured-product, and benefits sections.

import { Component } from '@angular/core';
import { HeroComponent } from './components/hero/hero.component';
import { FeaturedProductsComponent } from './components/featured-products/featured-products.component';
import { CategorySectionComponent } from './components/category-section/category-section.component';
import { BenefitsComponent } from './components/benefits/benefits.component';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [HeroComponent, FeaturedProductsComponent, CategorySectionComponent, BenefitsComponent],
  templateUrl: './home.component.html',
  styleUrl: './home.component.css'
})
export class HomeComponent {

}
