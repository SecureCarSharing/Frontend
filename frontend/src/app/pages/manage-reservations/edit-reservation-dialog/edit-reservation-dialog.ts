import {
  Component,
  DestroyRef,
  computed,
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
import { FormsModule } from '@angular/forms';
import { Subscription } from 'rxjs';
import { MessageService } from 'primeng/api';
import { ButtonModule } from 'primeng/button';
import { DialogModule } from 'primeng/dialog';
import { IftaLabelModule } from 'primeng/iftalabel';
import { InputNumberModule } from 'primeng/inputnumber';
import { MessageModule } from 'primeng/message';
import { SelectModule } from 'primeng/select';
import { TagModule } from 'primeng/tag';

import { AdminReservation, AdminReservationChange } from '../../../reservations/reservation.model';
import { ReservationService } from '../../../reservations/reservation.service';
import { reservationErrorMessage } from '../../../reservations/reservation-errors';
import {
  STATUS_TAGS,
  formatCountdown,
  formatTariff,
  vehicleName,
} from '../../../reservations/reservation-format';
import { Vehicle } from '../../../vehicles/vehicle.model';
import { VehicleService, formatPlate } from '../../../vehicles/vehicle.service';

const MIN_TARIFF = 1;
const MAX_TARIFF = 99;

interface VehicleOption {
  value: number;
  label: string;
}

function toOption(vehicle: Vehicle): VehicleOption {
  const where = `${vehicle.address.street}, ${vehicle.address.city}`;
  return {
    value: vehicle.id,
    label: `${formatPlate(vehicle.plate)} · ${vehicleName(vehicle)} · ${where}`,
  };
}

@Component({
  selector: 'app-edit-reservation-dialog',
  imports: [
    FormsModule,
    ButtonModule,
    DialogModule,
    IftaLabelModule,
    InputNumberModule,
    MessageModule,
    SelectModule,
    TagModule,
  ],
  templateUrl: './edit-reservation-dialog.html',
  styleUrl: './edit-reservation-dialog.css',
})
export class EditReservationDialog {
  private readonly vehicleService = inject(VehicleService);
  private readonly reservationService = inject(ReservationService);
  private readonly messageService = inject(MessageService);
  private readonly destroyRef = inject(DestroyRef);
  private vehiclesRequest?: Subscription;

  readonly reservation = input<AdminReservation | null>(null);
  readonly secondsLeft = input(0);
  readonly visible = model(false);
  readonly saved = output<AdminReservation>();

  protected readonly formatCountdown = formatCountdown;
  protected readonly formatPlate = formatPlate;
  protected readonly formatTariff = formatTariff;
  protected readonly vehicleName = vehicleName;
  protected readonly minTariff = MIN_TARIFF;
  protected readonly maxTariff = MAX_TARIFF;

  protected readonly vehicleOptions = signal<VehicleOption[]>([]);
  protected readonly loadingVehicles = signal(false);
  protected readonly vehicleId = signal<number | null>(null);
  protected readonly tariff = signal<number | null>(null);
  protected readonly submitting = signal(false);
  protected readonly error = signal<string | null>(null);

  protected readonly statusTag = computed(() => {
    const reservation = this.reservation();
    return reservation ? STATUS_TAGS[reservation.status] : null;
  });

  protected readonly canChangeVehicle = computed(
    () => this.reservation()?.status === 'RESERVED' && this.secondsLeft() > 0,
  );

  protected readonly stillOpen = computed(
    () => this.reservation()?.status === 'ACTIVE' || this.canChangeVehicle(),
  );

  protected readonly tariffValid = computed(() => {
    const value = this.tariff();
    return value !== null && Number.isInteger(value) && value >= MIN_TARIFF && value <= MAX_TARIFF;
  });

  protected readonly changes = computed<AdminReservationChange>(() => {
    const reservation = this.reservation();
    const changes: AdminReservationChange = {};
    const vehicleId = this.vehicleId();
    if (reservation && vehicleId !== null && this.canChangeVehicle()) {
      changes.vehicle = vehicleId;
    }
    const tariff = this.tariff();
    if (reservation && this.tariffValid() && tariff !== reservation.cents_per_minute) {
      changes.cents_per_minute = tariff!;
    }
    return changes;
  });

  protected readonly canSave = computed(
    () =>
      this.stillOpen() &&
      this.tariffValid() &&
      Object.keys(this.changes()).length > 0 &&
      !this.submitting(),
  );

  constructor() {
    effect(() => {
      if (this.visible()) {
        untracked(() => this.reset());
      }
    });
  }

  protected close(): void {
    this.visible.set(false);
  }

  protected save(): void {
    const reservation = this.reservation();
    if (!reservation || !this.canSave()) return;

    this.submitting.set(true);
    this.error.set(null);
    this.reservationService
      .adminUpdate(reservation.id, this.changes())
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (updated) => {
          this.submitting.set(false);
          this.messageService.add({
            severity: 'success',
            summary: 'Prenotazione modificata',
            detail: `#${updated.id} · ${vehicleName(updated.vehicle)} (${formatPlate(updated.vehicle.plate)}) · ${formatTariff(updated.cents_per_minute)}`,
          });
          this.saved.emit(updated);
          this.close();
        },
        error: (err: HttpErrorResponse) => {
          this.submitting.set(false);
          this.error.set(reservationErrorMessage(err));
          if (err.status === 409 && this.canChangeVehicle()) {
            this.vehicleId.set(null);
            this.loadVehicles();
          }
        },
      });
  }

  private reset(): void {
    this.vehicleId.set(null);
    this.tariff.set(this.reservation()?.cents_per_minute ?? null);
    this.error.set(null);
    this.submitting.set(false);
    this.vehicleOptions.set([]);
    if (this.canChangeVehicle()) {
      this.loadVehicles();
    }
  }

  private loadVehicles(): void {
    this.vehiclesRequest?.unsubscribe();
    this.loadingVehicles.set(true);
    this.vehiclesRequest = this.vehicleService
      .list()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (vehicles) => {
          this.vehicleOptions.set(vehicles.map(toOption));
          this.loadingVehicles.set(false);
        },
        error: (err: HttpErrorResponse) => {
          this.vehicleOptions.set([]);
          this.loadingVehicles.set(false);
          this.error.set(
            err.status === 0 || err.status === 401
              ? reservationErrorMessage(err)
              : 'Impossibile caricare i veicoli disponibili.',
          );
        },
      });
  }
}
