import { Address, Vehicle } from '../vehicles/vehicle.model';
import { ReservationStatus } from './reservation.model';

type TagSeverity = 'success' | 'secondary' | 'info' | 'warn' | 'danger' | 'contrast';

export const STATUS_TAGS: Record<ReservationStatus, { label: string; severity: TagSeverity }> = {
  RESERVED: { label: 'Prenotata', severity: 'info' },
  ACTIVE: { label: 'In corso', severity: 'success' },
  COMPLETED: { label: 'Conclusa', severity: 'secondary' },
  CANCELLED: { label: 'Annullata', severity: 'danger' },
};

const EURO = new Intl.NumberFormat('it-IT', { style: 'currency', currency: 'EUR' });
const DATE_TIME = new Intl.DateTimeFormat('it-IT', {
  day: '2-digit',
  month: '2-digit',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
});

export function formatCents(cents: number): string {
  return EURO.format(cents / 100);
}

export function formatDateTime(iso: string | null): string {
  const date = iso ? new Date(iso) : null;
  return date && !Number.isNaN(date.getTime()) ? DATE_TIME.format(date) : '—';
}

export function secondsLeft(expiresAt: string | null, now: number): number {
  const end = expiresAt ? Date.parse(expiresAt) : NaN;
  return Number.isNaN(end) ? 0 : Math.max(0, Math.ceil((end - now) / 1000));
}

export function formatCountdown(seconds: number): string {
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
}

export function vehicleName(vehicle: Vehicle): string {
  return `${vehicle.brand ?? ''} ${vehicle.model}`.trim();
}

export function formatAddress(address: Address): string {
  return `${address.street}, ${[address.zip_code, address.city].filter(Boolean).join(' ')}`;
}

export function formatTariff(centsPerMinute: number): string {
  return `${formatCents(centsPerMinute)}/min`;
}

export function toIsoDay(date: Date | null): string | null {
  if (!date) return null;
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${date.getFullYear()}-${month}-${day}`;
}
