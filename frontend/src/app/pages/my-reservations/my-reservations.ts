import { Component, DestroyRef, OnInit, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { HttpErrorResponse } from '@angular/common/http';
import { RouterLink } from '@angular/router';
import { Subscription } from 'rxjs';
import { ConfirmationService, MessageService } from 'primeng/api';
import { ButtonModule } from 'primeng/button';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { MessageModule } from 'primeng/message';
import { TableModule } from 'primeng/table';
import { TagModule } from 'primeng/tag';

import { AccountMenu } from '../../auth/account-menu/account-menu';
import { Reservation } from '../../reservations/reservation.model';
import { ReservationService } from '../../reservations/reservation.service';
import { reservationErrorMessage } from '../../reservations/reservation-errors';
import { StartReservation } from '../../reservations/start-reservation/start-reservation';
import {
  STATUS_TAGS,
  formatAddress,
  formatCents,
  formatCountdown,
  formatDateTime,
  secondsLeft,
  vehicleName,
} from '../../reservations/reservation-format';
import { formatPlate } from '../../vehicles/vehicle.service';
import { ChangeVehicleDialog } from './change-vehicle-dialog/change-vehicle-dialog';

const isOpen = (r: Reservation) => r.status === 'RESERVED' || r.status === 'ACTIVE';

@Component({
  selector: 'app-my-reservations',
  imports: [
    RouterLink,
    ButtonModule,
    ConfirmDialogModule,
    MessageModule,
    TableModule,
    TagModule,
    AccountMenu,
    ChangeVehicleDialog,
    StartReservation,
  ],
  providers: [ConfirmationService],
  templateUrl: './my-reservations.html',
  styleUrl: './my-reservations.css',
})
export class MyReservations implements OnInit {
  private readonly reservationService = inject(ReservationService);
  private readonly confirmationService = inject(ConfirmationService);
  private readonly messageService = inject(MessageService);
  private readonly destroyRef = inject(DestroyRef);
  private request?: Subscription;
  private readonly lapsed = new Set<number>();

  protected readonly formatPlate = formatPlate;
  protected readonly formatAddress = formatAddress;
  protected readonly formatCents = formatCents;
  protected readonly formatCountdown = formatCountdown;
  protected readonly formatDateTime = formatDateTime;
  protected readonly vehicleName = vehicleName;

  protected readonly reservations = signal<Reservation[]>([]);
  protected readonly loading = signal(false);
  protected readonly loaded = signal(false);
  protected readonly error = signal<string | null>(null);
  protected readonly cancellingId = signal<number | null>(null);
  protected readonly now = signal(Date.now());

  protected readonly current = computed(() => this.reservations().filter(isOpen));
  protected readonly history = computed(() => this.reservations().filter((r) => !isOpen(r)));

  protected readonly changing = signal<Reservation | null>(null);
  protected readonly changeVisible = signal(false);
  protected readonly changingSecondsLeft = computed(() => {
    const reservation = this.changing();
    return reservation ? this.secondsLeft(reservation) : 0;
  });

  constructor() {
    const timer = setInterval(() => this.tick(), 1000);
    this.destroyRef.onDestroy(() => clearInterval(timer));
  }

  ngOnInit(): void {
    this.load();
  }

  protected load(): void {
    this.request?.unsubscribe();
    this.loading.set(true);
    this.error.set(null);
    this.request = this.reservationService
      .listMine()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (reservations) => {
          this.reservations.set(reservations);
          this.loading.set(false);
          this.loaded.set(true);
        },
        error: (err: HttpErrorResponse) => {
          this.loading.set(false);
          this.error.set(reservationErrorMessage(err));
        },
      });
  }

  protected statusTag(reservation: Reservation) {
    return STATUS_TAGS[reservation.status];
  }

  protected secondsLeft(reservation: Reservation): number {
    return secondsLeft(reservation.expires_at, this.now());
  }

  protected canManage(reservation: Reservation): boolean {
    return reservation.status === 'RESERVED' && this.secondsLeft(reservation) > 0;
  }

  protected openChange(reservation: Reservation): void {
    this.changing.set(reservation);
    this.changeVisible.set(true);
  }

  protected replace(updated: Reservation): void {
    this.reservations.update((list) => list.map((r) => (r.id === updated.id ? updated : r)));
  }

  protected confirmCancel(reservation: Reservation): void {
    const vehicle = reservation.vehicle;
    this.confirmationService.confirm({
      header: 'Annulla prenotazione',
      message: `Annullare la prenotazione di ${vehicleName(vehicle)} (${formatPlate(vehicle.plate)})? Il veicolo tornerà disponibile per gli altri.`,
      icon: 'pi pi-exclamation-triangle',
      acceptLabel: 'Annulla prenotazione',
      rejectLabel: 'Indietro',
      acceptButtonProps: { severity: 'danger', icon: 'pi pi-times' },
      rejectButtonProps: { severity: 'secondary', text: true },
      defaultFocus: 'reject',
      accept: () => this.cancel(reservation),
    });
  }

  private cancel(reservation: Reservation): void {
    this.cancellingId.set(reservation.id);
    this.reservationService
      .cancel(reservation.id)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (updated) => {
          this.cancellingId.set(null);
          this.replace(updated);
          this.messageService.add({
            severity: 'success',
            summary: 'Prenotazione annullata',
            detail: formatPlate(updated.vehicle.plate),
          });
        },
        error: (err: HttpErrorResponse) => {
          this.cancellingId.set(null);
          this.messageService.add({
            severity: 'error',
            summary: 'Annullamento non riuscito',
            detail: reservationErrorMessage(err),
          });
          this.load();
        },
      });
  }

  private tick(): void {
    this.now.set(Date.now());
    const runOut = this.reservations().filter(
      (r) => r.status === 'RESERVED' && !this.lapsed.has(r.id) && this.secondsLeft(r) === 0,
    );
    if (runOut.length === 0 || this.loading()) return;
    runOut.forEach((r) => this.lapsed.add(r.id));
    this.load();
  }
}
