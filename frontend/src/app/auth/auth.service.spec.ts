import { TestBed } from '@angular/core/testing';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { AuthService } from './auth.service';
import { authInterceptor } from './auth.interceptor';

describe('AuthService & authInterceptor', () => {
  let service: AuthService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    sessionStorage.clear();
    TestBed.configureTestingModule({
      providers: [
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

  it('logs in, attaches Token header on profile request, and logs out', () => {
    let loadedEmail: string | undefined;
    service.login({ email: 'mario.rossi@example.com', password: 'Sicura2026!@#' }).subscribe((user) => {
      loadedEmail = user?.email;
    });

    const loginReq = httpMock.expectOne('/api/v1/auth/login/');
    expect(loginReq.request.method).toBe('POST');
    loginReq.flush({ key: 'tok-abc' });

    const userReq = httpMock.expectOne('/api/v1/auth/user/');
    expect(userReq.request.headers.get('Authorization')).toBe('Token tok-abc');
    userReq.flush({
      name: 'Mario',
      surname: 'Rossi',
      email: 'mario.rossi@example.com',
      phone: '3331234567',
      roles: ['FM'],
    });

    expect(service.loggedIn()).toBe(true);
    expect(service.canManageVehicles()).toBe(true);
    expect(service.canManageUsers()).toBe(false);
    expect(service.isAdmin()).toBe(false);
    expect(loadedEmail).toBe('mario.rossi@example.com');

    service.logout().subscribe();
    const logoutReq = httpMock.expectOne('/api/v1/auth/logout/');
    expect(logoutReq.request.headers.get('Authorization')).toBe('Token tok-abc');
    logoutReq.flush({ detail: 'Successfully logged out.' });

    expect(service.loggedIn()).toBe(false);
    expect(service.user()).toBeNull();
  });
});
