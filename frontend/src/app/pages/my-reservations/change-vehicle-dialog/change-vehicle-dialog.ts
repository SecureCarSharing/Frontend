import {
  Component,
  DestroyRef,
  effect,
  inject,
  input,
  model,
  output,
  signal,
  untracked,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { HttpErrorResponse } from '@angular/common/http';
import { Subscription } from 'rxjs';
import { MessageService } from 'primeng/api';
import { ButtonModule } from 'primeng/button';
import { DialogModule } from 'primeng/dialog';
import { IconFieldModule } from 'primeng/iconfield';
import { InputIconModule } from 'primeng/inputicon';
import { InputTextModule } from 'primeng/inputtext';
import { MessageModule } from 'primeng/message';
import { Table, TableModule } from 'primeng/table';

import { Reservation } from '../../../reservations/reservation.model';
import { ReservationService } from '../../../reservations/reservation.service';
import { reservationErrorMessage } from '../../../reservations/reservation-errors';
import { formatCountdown, vehicleName } from '../../../reservations/reservation-format';
import { Vehicle } from '../../../vehicles/vehicle.model';
import { VehicleService, formatPlate } from '../../../vehicles/vehicle.service';

@Component({
  selector: 'app-change-vehicle-dialog',
  imports: [
    ButtonModule,
    DialogModule,
    IconFieldModule,
    InputIconModule,
    InputTextModule,
    MessageModule,
    TableModule,
  ],
  templateUrl: './change-vehicle-dialog.html',
  styleUrl: './change-vehicle-dialog.css',
})
export class ChangeVehicleDialog {
  private readonly vehicleService = inject(VehicleService);
  private readonly reservationService = inject(ReservationService);
  private readonly messageService = inject(MessageService);
  private readonly destroyRef = inject(DestroyRef);
  private vehiclesRequest?: Subscription;

  readonly reservation = input<Reservation | null>(null);
  readonly secondsLeft = input(0);
  readonly visible = model(false);
  readonly changed = output<Reservation>();

  protected readonly formatPlate = formatPlate;
  protected readonly formatCountdown = formatCountdown;
  protected readonly vehicleName = vehicleName;

  protected readonly vehicles = signal<Vehicle[]>([]);
  protected readonly loading = signal(false);
  protected readonly selected = signal<Vehicle | null>(null);
  protected readonly submitting = signal(false);
  protected readonly error = signal<string | null>(null);

  constructor() {
    effect(() => {
      if (this.visible()) {
        untracked(() => {
          this.selected.set(null);
          this.error.set(null);
          this.submitting.set(false);
          this.loadVehicles();
        });
      }
    });
  }

  protected search(table: Table, event: Event): void {
    table.filterGlobal((event.target as HTMLInputElement).value, 'contains');
  }

  protected close(): void {
    this.visible.set(false);
  }

  protected confirm(): void {
    const reservation = this.reservation();
    const vehicle = this.selected();
    if (!reservation || !vehicle || this.secondsLeft() === 0 || this.submitting()) return;

    this.submitting.set(true);
    this.error.set(null);
    this.reservationService
      .changeVehicle(reservation.id, vehicle.id)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (updated) => {
          this.submitting.set(false);
          this.messageService.add({
            severity: 'success',
            summary: 'Veicolo cambiato',
            detail: `${vehicleName(updated.vehicle)} (${formatPlate(updated.vehicle.plate)})`,
          });
          this.changed.emit(updated);
          this.close();
        },
        error: (err: HttpErrorResponse) => {
          this.submitting.set(false);
          this.error.set(reservationErrorMessage(err));
          if (err.status === 409) {
            this.selected.set(null);
            this.loadVehicles();
          }
        },
      });
  }

  private loadVehicles(): void {
    this.vehiclesRequest?.unsubscribe();
    this.loading.set(true);
    this.vehiclesRequest = this.vehicleService
      .list()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (vehicles) => {
          this.vehicles.set(vehicles);
          this.loading.set(false);
        },
        error: (err: HttpErrorResponse) => {
          this.vehicles.set([]);
          this.loading.set(false);
          this.error.set(
            err.status === 0 || err.status === 401
              ? reservationErrorMessage(err)
              : 'Impossibile caricare i veicoli disponibili.',
          );
        },
      });
  }
}
