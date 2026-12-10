import {
  Component,
  DestroyRef,
  effect,
  inject,
  input,
  model,
  signal,
  untracked,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { HttpErrorResponse } from '@angular/common/http';
import { Router } from '@angular/router';
import { MessageService } from 'primeng/api';
import { ButtonModule } from 'primeng/button';
import { DialogModule } from 'primeng/dialog';
import { MessageModule } from 'primeng/message';

import { Vehicle } from '../../vehicles/vehicle.model';
import { formatPlate } from '../../vehicles/vehicle.service';
import { ReservationService } from '../reservation.service';
import { reservationErrorMessage } from '../reservation-errors';
import { formatAddress, formatTariff, vehicleName } from '../reservation-format';

// shortcut: copia di DEFAULT_TARIFF del backend (reservations/value_objects.py), da aggiornare se cambia lì
const DEFAULT_CENTS_PER_MINUTE = 25;

@Component({
  selector: 'app-reservation-dialog',
  imports: [ButtonModule, DialogModule, MessageModule],
  templateUrl: './reservation-dialog.html',
  styleUrl: './reservation-dialog.css',
})
export class ReservationDialog {
  private readonly reservationService = inject(ReservationService);
  private readonly messageService = inject(MessageService);
  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);

  readonly vehicle = input<Vehicle | null>(null);
  readonly visible = model(false);

  protected readonly formatPlate = formatPlate;
  protected readonly formatAddress = formatAddress;
  protected readonly vehicleName = vehicleName;
  protected readonly tariff = formatTariff(DEFAULT_CENTS_PER_MINUTE);

  protected readonly submitting = signal(false);
  protected readonly error = signal<string | null>(null);

  constructor() {
    effect(() => {
      if (this.visible()) {
        untracked(() => {
          this.error.set(null);
          this.submitting.set(false);
        });
      }
    });
  }

  protected onVisibleChange(next: boolean): void {
    if (!next && this.submitting()) return;
    this.visible.set(next);
  }

  protected close(): void {
    if (this.submitting()) return;
    this.visible.set(false);
  }

  protected confirm(): void {
    const vehicle = this.vehicle();
    if (!vehicle || this.submitting()) return;

    this.submitting.set(true);
    this.error.set(null);
    this.reservationService
      .create({ vehicle: vehicle.id })
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (reservation) => {
          this.submitting.set(false);
          this.messageService.add({
            severity: 'success',
            summary: 'Veicolo prenotato',
            detail: `${vehicleName(reservation.vehicle)} (${formatPlate(reservation.vehicle.plate)})`,
          });
          this.close();
          this.router.navigate(['/prenotazioni']);
        },
        error: (err: HttpErrorResponse) => {
          this.submitting.set(false);
          this.error.set(reservationErrorMessage(err));
        },
      });
  }
}
