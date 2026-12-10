import { Address, Vehicle } from '../vehicles/vehicle.model';


export interface ReservationCreate {
  vehicle: number;
  starts_at: string;
  ends_at: string;
  pickup_address: Address;
  dropoff_address: Address;
}

export type ReservationStatus = 'RESERVED' | 'ACTIVE' | 'COMPLETED' | 'CANCELLED';

export interface Reservation {
  id: number;
  vehicle: Vehicle;
  status: ReservationStatus;
  pickup_address: Address;
  dropoff_address: Address | null;
  starts_at: string | null;
  ends_at: string | null;
  expires_at: string | null;
  cents_per_minute: number;
  total_cents: number | null;
  created_at: string;
  updated_at: string;
}

export interface ReservationUser {
  id: number;
  email: string;
  name: string;
  surname: string;
}

export interface AdminReservation extends Reservation {
  user: ReservationUser;
}

export interface ReservationFilters {
  user?: string;
  vehicle?: string;
  status?: ReservationStatus | null;
  date_from?: string | null;
  date_to?: string | null;
}

export interface AdminReservationChange {
  vehicle?: number;
  cents_per_minute?: number;
}
