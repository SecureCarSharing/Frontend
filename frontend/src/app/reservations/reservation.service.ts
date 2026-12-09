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

  listMine(): Observable<Reservation[]> {
    return this.http.get<Reservation[]>(this.baseUrl);
  }

  changeVehicle(id: number, vehicleId: number): Observable<Reservation> {
    return this.http.patch<Reservation>(this.detailUrl(id), { vehicle: vehicleId });
  }

  cancel(id: number): Observable<Reservation> {
    return this.http.patch<Reservation>(`${this.detailUrl(id)}cancel/`, {});
  }

  private detailUrl(id: number): string {
    return `${this.baseUrl}${id}/`;
  }
}
