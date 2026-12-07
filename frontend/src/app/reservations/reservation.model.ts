import { Address } from '../vehicles/vehicle.model';

export interface ReservationCreate {
  vehicle: number;
  starts_at: string;
  ends_at: string;
  pickup_address: Address;
  dropoff_address: Address;
}

export interface Reservation extends ReservationCreate {
  id: number;
  created_at: string;
  updated_at: string;
}

export type ReservationStatus = 'RESERVED' | 'ACTIVE' | 'COMPLETED' | 'CANCELLED';

export interface UserReservation {
  id: number;
  vehicle: number;
  status: ReservationStatus;
  starts_at: string | null;
  ends_at: string | null;
  pickup_address: Address;
  dropoff_address: Address | null;
  cents_per_minute: number;
  total_cents: number | null;
  created_at: string;
  updated_at: string;
}
