import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable, tap } from 'rxjs';

export interface UserSummary {
  userId: number;
  name: string;
  email: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface LoginResponse {
  status: string;
  token: string;
  user: UserSummary;
}

export interface RegisterRequest {
  name: string;
  email: string;
  password: string;
  phone: string;
  address: string;
  birthDate: string;
}

export interface RegisterResponse {
  status: string;
  message: string;
}

@Injectable({ providedIn: 'root' })
// Mengelola sesi login browser. user$ memberi tahu navbar dan komponen lain saat pengguna login atau logout.
export class AuthService {
  private http = inject(HttpClient);

  private readonly apiUrl = 'https://localhost:7140/api/auth';
  private readonly TOKEN_KEY = 'token';
  private readonly USER_KEY = 'user';

  private userSubject = new BehaviorSubject<UserSummary | null>(null);
  user$ = this.userSubject.asObservable();

  constructor() {
    this.userSubject.next(this.isLoggedIn() ? this.loadUser() : null);
  }

  // Menyimpan token dan ringkasan pengguna setelah login berhasil, lalu memberi tahu semua subscriber.
  login(data: LoginRequest): Observable<LoginResponse> {
    return this.http.post<LoginResponse>(`${this.apiUrl}/login`, data).pipe(
      tap((res) => {
        localStorage.setItem(this.TOKEN_KEY, res.token);
        localStorage.setItem(this.USER_KEY, JSON.stringify(res.user));
        this.userSubject.next(res.user);
      }),
    );
  }

  register(data: RegisterRequest): Observable<RegisterResponse> {
    return this.http.post<RegisterResponse>(`${this.apiUrl}/register`, data);
  }

  // Menghapus data sesi lokal dan mengirim null agar tampilan yang bergantung pada login ikut diperbarui.
  logout(): void {
    localStorage.removeItem(this.TOKEN_KEY);
    localStorage.removeItem(this.USER_KEY);
    this.userSubject.next(null);
  }

  getCurrentUser(): UserSummary | null {
  return this.userSubject.value;
}

  getToken(): string | null {
    return localStorage.getItem(this.TOKEN_KEY);
  }

  // Memeriksa bentuk dan masa berlaku token untuk navigasi. Validasi tanda tangan serta izin API dilakukan backend.
  isLoggedIn(): boolean {
    const token = this.getToken();
    if (!token) return false;

    try {
      const payload = JSON.parse(
        atob(token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')),
      );
      if (payload.exp && payload.exp * 1000 < Date.now()) {
        this.logout();
        return false;
      }
      return true;
    } catch {
      this.logout();
      return false;
    }
  }

  private loadUser(): UserSummary | null {
    const raw = localStorage.getItem(this.USER_KEY);
    return raw ? JSON.parse(raw) : null;
  }
}
