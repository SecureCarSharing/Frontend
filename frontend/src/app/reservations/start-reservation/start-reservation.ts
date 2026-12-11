import { Component, DestroyRef, inject, input, output, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { HttpErrorResponse } from '@angular/common/http';
import { ConfirmationService, MessageService } from 'primeng/api';
import { ButtonModule } from 'primeng/button';

import { formatPlate } from '../../vehicles/vehicle.service';
import { Reservation } from '../reservation.model';
import { ReservationService } from '../reservation.service';
import { reservationErrorMessage } from '../reservation-errors';
import { formatTariff, vehicleName } from '../reservation-format';

@Component({
  selector: 'app-start-reservation',
  imports: [ButtonModule],
  templateUrl: './start-reservation.html',
})
export class StartReservation {
  private readonly reservationService = inject(ReservationService);
  private readonly confirmationService = inject(ConfirmationService);
  private readonly messageService = inject(MessageService);
  private readonly destroyRef = inject(DestroyRef);

  readonly reservation = input.required<Reservation>();
  readonly started = output<Reservation>();
  readonly failed = output<void>();

  protected readonly starting = signal(false);

  protected confirmStart(): void {
    const reservation = this.reservation();
    const vehicle = reservation.vehicle;
    this.confirmationService.confirm({
      header: 'Inizia noleggio',
      message: `Avviare il noleggio di ${vehicleName(vehicle)} (${formatPlate(vehicle.plate)})? Da ora si paga a minuto: ${formatTariff(reservation.cents_per_minute)}.`,
      icon: 'pi pi-play',
      acceptLabel: 'Inizia noleggio',
      rejectLabel: 'Indietro',
      acceptButtonProps: { icon: 'pi pi-play' },
      rejectButtonProps: { severity: 'secondary', text: true },
      defaultFocus: 'reject',
      accept: () => this.start(reservation),
    });
  }

  private start(reservation: Reservation): void {
    if (this.starting()) return;
    this.starting.set(true);
    this.reservationService
      .start(reservation.id)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (updated) => {
          this.starting.set(false);
          this.messageService.add({
            severity: 'success',
            summary: 'Noleggio iniziato',
            detail: formatPlate(updated.vehicle.plate),
          });
          this.started.emit(updated);
        },
        error: (err: HttpErrorResponse) => {
          this.starting.set(false);
          this.messageService.add({
            severity: 'error',
            summary: 'Avvio non riuscito',
            detail: reservationErrorMessage(err),
          });
          this.failed.emit();
        },
      });
  }
}
