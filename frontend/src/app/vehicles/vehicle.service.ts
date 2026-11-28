import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { Vehicle, VehicleFilters, VehicleInput } from './vehicle.model';

@Injectable({ providedIn: 'root' })
export class VehicleService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = '/api/v1/vehicles/';

  list(filters: VehicleFilters = {}): Observable<Vehicle[]> {
    let params = new HttpParams();
    for (const [key, value] of Object.entries(filters)) {
      const trimmed = value?.trim();
      if (trimmed) {
        params = params.set(key, trimmed);
      }
    }
    return this.http.get<Vehicle[]>(this.baseUrl, { params });
  }

  create(vehicle: VehicleInput): Observable<Vehicle> {
    return this.http.post<Vehicle>(this.baseUrl, vehicle);
  }

  update(id: number, vehicle: VehicleInput): Observable<Vehicle> {
    return this.http.put<Vehicle>(this.detailUrl(id), vehicle);
  }

  remove(id: number): Observable<void> {
    return this.http.delete<void>(this.detailUrl(id));
  }

  private detailUrl(id: number): string {
    return `${this.baseUrl}${id}/`;
  }
}

export function formatPlate(plate: string): string {
  return plate.length === 7 ? `${plate.slice(0, 2)} ${plate.slice(2, 5)} ${plate.slice(5)}` : plate;
}
