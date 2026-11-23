import { Component, DestroyRef, OnInit, inject } from '@angular/core';
import { AsyncPipe, NgIf } from '@angular/common';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { catchError, of, switchMap } from 'rxjs';
import { CartService } from '../../services/cart.service';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [RouterLink, RouterLinkActive, AsyncPipe, NgIf],
  templateUrl: './navbar.component.html',
  styleUrl: './navbar.component.css'
})
export class NavbarComponent implements OnInit {
  auth = inject(AuthService);
  cartService = inject(CartService);
  private destroyRef = inject(DestroyRef);

  // Memperbarui badge keranjang saat pengguna berubah dan meresetnya ke nol saat logout.
  // Subscription dihentikan otomatis saat komponen dihancurkan.
  ngOnInit(): void {
    this.auth.user$.pipe(
      switchMap(user => {
        this.cartService.resetCount();
        return user ? this.cartService.getCart().pipe(catchError(() => of(null))) : of(null);
      }),
      takeUntilDestroyed(this.destroyRef)
    ).subscribe();
  }
}