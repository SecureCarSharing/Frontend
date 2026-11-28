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
