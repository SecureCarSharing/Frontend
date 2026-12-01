import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { Vehicle, VehicleFilters, VehicleInput } from './vehicle.model';

@Injectable({ providedIn: 'root' })
export class VehicleService {
  private readonly http = inject(HttpClient);

  private readonly customerUrl = '/api/v1/vehicles/';

  private readonly adminUrl = '/api/v1/admin/vehicles/';

  list(filters: VehicleFilters = {}): Observable<Vehicle[]> {
    return this.http.get<Vehicle[]>(this.customerUrl, { params: toParams(filters) });
  }

  listAll(filters: VehicleFilters = {}): Observable<Vehicle[]> {
    return this.http.get<Vehicle[]>(this.adminUrl, { params: toParams(filters) });
  }

  create(vehicle: VehicleInput): Observable<Vehicle> {
    return this.http.post<Vehicle>(this.adminUrl, vehicle);
  }

  update(id: number, vehicle: VehicleInput): Observable<Vehicle> {
    return this.http.put<Vehicle>(this.adminDetailUrl(id), vehicle);
  }

  remove(id: number): Observable<void> {
    return this.http.delete<void>(this.adminDetailUrl(id));
  }

  private adminDetailUrl(id: number): string {
    return `${this.adminUrl}${id}/`;
  }
}

function toParams(filters: VehicleFilters): HttpParams {
  let params = new HttpParams();
  for (const [key, value] of Object.entries(filters)) {
    const trimmed = value?.trim();
    if (trimmed) {
      params = params.set(key, trimmed);
    }
  }
  return params;
}

export function formatPlate(plate: string): string {
  return plate.length === 7 ? `${plate.slice(0, 2)} ${plate.slice(2, 5)} ${plate.slice(5)}` : plate;
}
