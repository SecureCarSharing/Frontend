import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { Reservation, ReservationCreate } from './reservation.model';

@Injectable({ providedIn: 'root' })
export class ReservationService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = '/api/v1/reservations/';

  create(reservation: ReservationCreate): Observable<Reservation> {
    return this.http.post<Reservation>(this.baseUrl, reservation);
  }
}
