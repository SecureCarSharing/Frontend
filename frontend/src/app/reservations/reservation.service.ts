import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { Address } from '../vehicles/vehicle.model';
import { Reservation, ReservationCreate, UserReservation } from './reservation.model';

@Injectable({ providedIn: 'root' })
export class ReservationService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = '/api/v1/reservations/';

  create(reservation: ReservationCreate): Observable<Reservation> {
    return this.http.post<Reservation>(this.baseUrl, reservation);
  }

  listMine(): Observable<UserReservation[]> {
    return this.http.get<UserReservation[]>(this.baseUrl);
  }

  end(reservationId: number, dropoffAddress: Address): Observable<UserReservation> {
    return this.http.patch<UserReservation>(`${this.baseUrl}${reservationId}/end/`, {
      dropoff_address: dropoffAddress,
    });
  }
}
