import { Component, inject } from '@angular/core';
import { AsyncPipe, NgIf } from '@angular/common';
import { NavigationEnd, Router, RouterOutlet } from '@angular/router';
import { filter, map, startWith } from 'rxjs';
import { NavbarComponent } from './shared/navbar/navbar.component';
import { FooterComponent } from './shared/footer/footer.component';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, NavbarComponent, FooterComponent, AsyncPipe, NgIf],
  templateUrl: './app.component.html',
  styleUrl: './app.component.css'
})
export class AppComponent {
  title = 'Cartly_FE';

  private router = inject(Router);
  private authRoutes = ['/login', '/register'];

  // Menyembunyikan navbar pada login/pendaftaran, termasuk saat halaman pertama kali dibuka sebelum event navigasi.
  hideNavbar$ = this.router.events.pipe(
    filter((e): e is NavigationEnd => e instanceof NavigationEnd),
    map((e) => this.authRoutes.includes(e.urlAfterRedirects.split('?')[0])),
    startWith(this.authRoutes.includes(location.pathname))
  );
}