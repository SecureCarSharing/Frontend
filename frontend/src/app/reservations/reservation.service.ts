import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { Address } from '../vehicles/vehicle.model';
import {
  AdminReservation,
  AdminReservationChange,
  Reservation,
  ReservationCreate,
  ReservationFilters,
} from './reservation.model';

@Injectable({ providedIn: 'root' })
export class ReservationService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = '/api/v1/reservations/';
  private readonly adminUrl = '/api/v1/admin/reservations/';

  create(reservation: ReservationCreate): Observable<Reservation> {
    return this.http.post<Reservation>(this.baseUrl, reservation);
  }

  start(id: number): Observable<Reservation> {
    return this.http.patch<Reservation>(`${this.detailUrl(id)}start/`, {});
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

  end(id: number, dropoffAddress: Address): Observable<Reservation> {
    return this.http.patch<Reservation>(`${this.detailUrl(id)}end/`, {
      dropoff_address: dropoffAddress,
    });
  }

  listAll(filters: ReservationFilters = {}): Observable<AdminReservation[]> {
    return this.http.get<AdminReservation[]>(this.adminUrl, { params: toParams(filters) });
  }

  adminUpdate(id: number, changes: AdminReservationChange): Observable<AdminReservation> {
    return this.http.patch<AdminReservation>(this.adminDetailUrl(id), changes);
  }

  adminCancel(id: number): Observable<AdminReservation> {
    return this.http.patch<AdminReservation>(`${this.adminDetailUrl(id)}cancel/`, {});
  }

  private detailUrl(id: number): string {
    return `${this.baseUrl}${id}/`;
  }

  private adminDetailUrl(id: number): string {
    return `${this.adminUrl}${id}/`;
  }
}

function toParams(filters: ReservationFilters): HttpParams {
  let params = new HttpParams();
  for (const [key, value] of Object.entries(filters)) {
    const trimmed = typeof value === 'string' ? value.trim() : '';
    if (trimmed) {
      params = params.set(key, trimmed);
    }
  }
  return params;
}
