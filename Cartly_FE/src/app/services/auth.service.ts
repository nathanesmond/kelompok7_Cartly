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
// Own the browser login session. user$ broadcasts login/logout changes to the navbar and other subscribers.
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

  // Store the API token and user summary after successful login, then notify subscribers.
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

  // Clear local session data and emit null so dependent UI resets immediately.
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

  // Check token structure and expiry for navigation. Signature validation and API authorization happen in the backend.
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
