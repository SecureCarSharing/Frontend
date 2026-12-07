import { HttpClient } from '@angular/common/http';
import { computed, inject, Injectable, PLATFORM_ID, signal } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { catchError, Observable, of, switchMap, tap } from 'rxjs';
import {
  AuthTokenResponse,
  LoginRequest,
  RegisterRequest,
  UpdateProfileRequest,
  UserProfile,
  UserRole,
} from './auth.models';

const TOKEN_STORAGE_KEY = 'car_sharing_auth_token';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));
  private readonly baseUrl = '/api/v1/auth';

  private readonly _token = signal<string | null>(this.readStoredToken());
  private readonly _user = signal<UserProfile | null>(null);

  readonly token = this._token.asReadonly();
  readonly user = this._user.asReadonly();
  readonly loggedIn = computed(() => this._token() !== null);
  readonly roles = computed<UserRole[]>(() => this._user()?.roles ?? []);
  readonly isAdmin = computed(() => this.roles().includes('ADMIN'));
  readonly canManageVehicles = computed(
    () => this.roles().includes('ADMIN') || this.roles().includes('FM'),
  );
  readonly canManageUsers = computed(
    () => this.roles().includes('ADMIN') || this.roles().includes('HR'),
  );

  constructor() {
    if (this._token()) {
      this.loadProfile().subscribe({
        error: () => this.clearSession(),
      });
    }
  }

  hasAnyRole(allowed: readonly UserRole[]): boolean {
    const current = this.roles();
    return allowed.some((role) => current.includes(role));
  }

  login(payload: LoginRequest): Observable<UserProfile | null> {
    return this.http.post<AuthTokenResponse>(`${this.baseUrl}/login/`, payload).pipe(
      tap((res) => this.storeToken(res.key)),
      switchMap(() => this.loadProfile().pipe(catchError(() => of(null)))),
    );
  }

  register(payload: RegisterRequest): Observable<UserProfile | null> {
    return this.http.post<AuthTokenResponse>(`${this.baseUrl}/registration/`, payload).pipe(
      tap((res) => this.storeToken(res.key)),
      switchMap(() => this.loadProfile().pipe(catchError(() => of(null)))),
    );
  }

  loadProfile(): Observable<UserProfile> {
    return this.http.get<UserProfile>(`${this.baseUrl}/user/`).pipe(
      tap((profile) => this._user.set(profile)),
    );
  }

  updateProfile(payload: UpdateProfileRequest): Observable<UserProfile> {
    return this.http.patch<UserProfile>(`${this.baseUrl}/user/`, payload).pipe(
      tap((profile) => this._user.set(profile)),
    );
  }

  logout(): Observable<void> {
    return this.http.post<unknown>(`${this.baseUrl}/logout/`, {}).pipe(
      catchError(() => of(null)),
      tap(() => this.clearSession()),
      switchMap(() => of(void 0)),
    );
  }

  clearSession(): void {
    this._token.set(null);
    this._user.set(null);
    if (this.isBrowser) {
      sessionStorage.removeItem(TOKEN_STORAGE_KEY);
    }
  }

  private storeToken(key: string): void {
    this._token.set(key);
    if (this.isBrowser) {
      sessionStorage.setItem(TOKEN_STORAGE_KEY, key);
    }
  }

  private readStoredToken(): string | null {
    if (!this.isBrowser) {
      return null;
    }
    const stored = sessionStorage.getItem(TOKEN_STORAGE_KEY);
    return stored && stored.trim().length > 0 ? stored : null;
  }
}
