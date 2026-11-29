import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { API_BASE_URL } from '../config/api.config';
import { authInterceptor } from '../interceptors/auth.interceptor';
import { UserProfile } from '../models/auth.models';
import { AuthService } from './auth.service';

describe('AuthService & authInterceptor', () => {
  let service: AuthService;
  let httpMock: HttpTestingController;

  const mockProfile: UserProfile = {
    pk: 1,
    name: 'Mario',
    surname: 'Rossi',
    email: 'mario.rossi@example.com',
    phone: '3331234567',
  };

  beforeEach(() => {
    sessionStorage.clear();
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        provideHttpClient(withInterceptors([authInterceptor])),
        provideHttpClientTesting(),
      ],
    });
    service = TestBed.inject(AuthService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
    sessionStorage.clear();
  });

  it('logs in, stores token, attaches Authorization header on profile, and logs out', () => {
    let loadedProfile: UserProfile | undefined;
    service.login({ email: 'mario.rossi@example.com', password: 'Sicura2026!@#' }).subscribe((p) => {
      loadedProfile = p;
    });

    const loginReq = httpMock.expectOne(`${API_BASE_URL}/auth/login/`);
    expect(loginReq.request.method).toBe('POST');
    expect(loginReq.request.headers.has('Authorization')).toBe(false);
    loginReq.flush({ key: 'token-abc-123' });

    const profileReq = httpMock.expectOne(`${API_BASE_URL}/auth/user/`);
    expect(profileReq.request.method).toBe('GET');
    expect(profileReq.request.headers.get('Authorization')).toBe('Token token-abc-123');
    profileReq.flush(mockProfile);

    expect(service.isAuthenticated()).toBe(true);
    expect(service.token()).toBe('token-abc-123');
    expect(loadedProfile).toEqual(mockProfile);

    service.logout().subscribe();
    const logoutReq = httpMock.expectOne(`${API_BASE_URL}/auth/logout/`);
    expect(logoutReq.request.method).toBe('POST');
    expect(logoutReq.request.headers.get('Authorization')).toBe('Token token-abc-123');
    logoutReq.flush({ detail: 'Successfully logged out.' });

    expect(service.isAuthenticated()).toBe(false);
    expect(service.token()).toBeNull();
    expect(service.user()).toBeNull();
  });

  it('registers user and loads profile', () => {
    service
      .register({
        name: 'Mario',
        surname: 'Rossi',
        email: 'mario.rossi@example.com',
        phone: '3331234567',
        password1: 'Sicura2026!@#',
        password2: 'Sicura2026!@#',
      })
      .subscribe();

    const regReq = httpMock.expectOne(`${API_BASE_URL}/auth/registration/`);
    expect(regReq.request.method).toBe('POST');
    regReq.flush({ key: 'token-reg-999' });

    const profileReq = httpMock.expectOne(`${API_BASE_URL}/auth/user/`);
    expect(profileReq.request.headers.get('Authorization')).toBe('Token token-reg-999');
    profileReq.flush(mockProfile);

    expect(service.user()).toEqual(mockProfile);
  });
});
