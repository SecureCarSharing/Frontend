import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ReservationService } from './reservation.service';

describe('ReservationService (booking and start)', () => {
  let service: ReservationService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(ReservationService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('books a vehicle sending only its id', () => {
    let bookedId: number | undefined;
    service.create({ vehicle: 3 }).subscribe((reservation) => (bookedId = reservation.id));

    const req = httpMock.expectOne('/api/v1/reservations/');
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual({ vehicle: 3 });
    req.flush({ id: 7, status: 'RESERVED' });

    expect(bookedId).toBe(7);
  });

  it('starts a reservation with an empty body', () => {
    let status: string | undefined;
    service.start(7).subscribe((reservation) => (status = reservation.status));

    const req = httpMock.expectOne('/api/v1/reservations/7/start/');
    expect(req.request.method).toBe('PATCH');
    expect(req.request.body).toEqual({});
    req.flush({ id: 7, status: 'ACTIVE' });

    expect(status).toBe('ACTIVE');
  });
});
