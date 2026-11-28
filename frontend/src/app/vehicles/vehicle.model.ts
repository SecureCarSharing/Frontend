export interface Address {
  street: string;
  city: string;
  zip_code: string;
}

export interface Vehicle {
  id: number;
  plate: string;
  brand?: string;
  model: string;
  address: Address;
}

export interface VehicleInput {
  plate: string;
  brand: string;
  model: string;
  address: Address;
}

export interface VehicleFilters {
  brand?: string;
  model?: string;
  plate?: string;
}

export type VehicleFilterKey = keyof VehicleFilters;
