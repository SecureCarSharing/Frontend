import { HttpClient } from '@angular/common/http';
import { Injectable, computed, inject, signal } from '@angular/core';
import { Observable, catchError, finalize, of, switchMap, tap } from 'rxjs';

import { API_BASE_URL } from '../config/api.config';
import {
  AuthTokenResponse,
  LoginRequest,
  RegisterRequest,
  UserProfile,
} from '../models/auth.models';

const TOKEN_STORAGE_KEY = 'car_sharing_auth_token';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);

  private readonly _token = signal<string | null>(this.readStoredToken());
  private readonly _user = signal<UserProfile | null>(null);

  readonly token = this._token.asReadonly();
  readonly user = this._user.asReadonly();
  readonly isAuthenticated = computed(() => this._token() !== null);

  login(payload: LoginRequest): Observable<UserProfile> {
    return this.http.post<AuthTokenResponse>(`${API_BASE_URL}/auth/login/`, payload).pipe(
      tap((response) => this.storeToken(response.key)),
      switchMap(() => this.loadProfile()),
    );
  }

  register(payload: RegisterRequest): Observable<UserProfile> {
    return this.http.post<AuthTokenResponse>(`${API_BASE_URL}/auth/registration/`, payload).pipe(
      tap((response) => this.storeToken(response.key)),
      switchMap(() => this.loadProfile()),
    );
  }

  loadProfile(): Observable<UserProfile> {
    return this.http.get<UserProfile>(`${API_BASE_URL}/auth/user/`).pipe(
      tap((profile) => this._user.set(profile)),
    );
  }

  restoreSession(): void {
    if (!this._token()) {
      return;
    }
    this.loadProfile()
      .pipe(
        catchError(() => {
          this.clearSession();
          return of(null);
        }),
      )
      .subscribe();
  }

  logout(): Observable<unknown> {
    if (!this._token()) {
      this.clearSession();
      return of(null);
    }
    return this.http.post(`${API_BASE_URL}/auth/logout/`, {}).pipe(
      catchError(() => of(null)),
      finalize(() => this.clearSession()),
    );
  }

  clearSession(): void {
    this._token.set(null);
    this._user.set(null);
    try {
      sessionStorage.removeItem(TOKEN_STORAGE_KEY);
    } catch {
      // Ignore storage access errors in restricted environments
    }
  }

  private storeToken(key: string): void {
    this._token.set(key);
    try {
      sessionStorage.setItem(TOKEN_STORAGE_KEY, key);
    } catch {
      // Ignore storage access errors in restricted environments
    }
  }

  private readStoredToken(): string | null {
    try {
      const stored = sessionStorage.getItem(TOKEN_STORAGE_KEY);
      return stored && stored.trim().length > 0 ? stored : null;
    } catch {
      return null;
    }
  }
}
