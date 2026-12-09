import { Component, DestroyRef, OnInit, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { HttpErrorResponse } from '@angular/common/http';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { Subscription } from 'rxjs';
import { ConfirmationService, MessageService } from 'primeng/api';
import { ButtonModule } from 'primeng/button';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { DatePickerModule } from 'primeng/datepicker';
import { IftaLabelModule } from 'primeng/iftalabel';
import { InputTextModule } from 'primeng/inputtext';
import { MessageModule } from 'primeng/message';
import { SelectModule } from 'primeng/select';
import { TableModule } from 'primeng/table';
import { TagModule } from 'primeng/tag';
import { TooltipModule } from 'primeng/tooltip';

import { AccountMenu } from '../../auth/account-menu/account-menu';
import {
  AdminReservation,
  ReservationFilters,
  ReservationStatus,
} from '../../reservations/reservation.model';
import { ReservationService } from '../../reservations/reservation.service';
import { reservationErrorMessage } from '../../reservations/reservation-errors';
import {
  STATUS_TAGS,
  formatAddress,
  formatCents,
  formatCountdown,
  formatDateTime,
  formatTariff,
  secondsLeft,
  toIsoDay,
  vehicleName,
} from '../../reservations/reservation-format';
import { formatPlate } from '../../vehicles/vehicle.service';
import { EditReservationDialog } from './edit-reservation-dialog/edit-reservation-dialog';

const STATUS_OPTIONS = (Object.keys(STATUS_TAGS) as ReservationStatus[]).map((value) => ({
  value,
  label: STATUS_TAGS[value].label,
}));

@Component({
  selector: 'app-manage-reservations',
  imports: [
    FormsModule,
    RouterLink,
    ButtonModule,
    ConfirmDialogModule,
    DatePickerModule,
    IftaLabelModule,
    InputTextModule,
    MessageModule,
    SelectModule,
    TableModule,
    TagModule,
    TooltipModule,
    AccountMenu,
    EditReservationDialog,
  ],
  providers: [ConfirmationService],
  templateUrl: './manage-reservations.html',
  styleUrl: './manage-reservations.css',
})
export class ManageReservations implements OnInit {
  private readonly reservationService = inject(ReservationService);
  private readonly confirmationService = inject(ConfirmationService);
  private readonly messageService = inject(MessageService);
  private readonly destroyRef = inject(DestroyRef);
  private request?: Subscription;
  private readonly lapsed = new Set<number>();

  protected readonly formatAddress = formatAddress;
  protected readonly formatCents = formatCents;
  protected readonly formatCountdown = formatCountdown;
  protected readonly formatDateTime = formatDateTime;
  protected readonly formatPlate = formatPlate;
  protected readonly formatTariff = formatTariff;
  protected readonly vehicleName = vehicleName;
  protected readonly statusOptions = STATUS_OPTIONS;

  protected readonly userFilter = signal('');
  protected readonly vehicleFilter = signal('');
  protected readonly statusFilter = signal<ReservationStatus | null>(null);
  protected readonly fromFilter = signal<Date | null>(null);
  protected readonly toFilter = signal<Date | null>(null);
  protected readonly applied = signal<ReservationFilters>({});
  protected readonly filtered = computed(() => Object.values(this.applied()).some(Boolean));

  protected readonly reservations = signal<AdminReservation[]>([]);
  protected readonly loading = signal(false);
  protected readonly error = signal<string | null>(null);
  protected readonly cancellingId = signal<number | null>(null);
  protected readonly now = signal(Date.now());

  protected readonly editing = signal<AdminReservation | null>(null);
  protected readonly editVisible = signal(false);
  protected readonly editingSecondsLeft = computed(() => {
    const reservation = this.editing();
    return reservation ? this.secondsLeft(reservation) : 0;
  });

  constructor() {
    const timer = setInterval(() => this.tick(), 1000);
    this.destroyRef.onDestroy(() => clearInterval(timer));
  }

  ngOnInit(): void {
    this.load();
  }

  protected applyFilters(): void {
    this.applied.set({
      user: this.userFilter().trim(),
      vehicle: this.vehicleFilter().trim(),
      status: this.statusFilter(),
      date_from: toIsoDay(this.fromFilter()),
      date_to: toIsoDay(this.toFilter()),
    });
    this.load();
  }

  protected resetFilters(): void {
    this.userFilter.set('');
    this.vehicleFilter.set('');
    this.statusFilter.set(null);
    this.fromFilter.set(null);
    this.toFilter.set(null);
    this.applyFilters();
  }

  protected load(): void {
    this.request?.unsubscribe();
    this.loading.set(true);
    this.error.set(null);
    this.request = this.reservationService
      .listAll(this.applied())
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (reservations) => {
          this.reservations.set(reservations);
          this.loading.set(false);
        },
        error: (err: HttpErrorResponse) => {
          this.reservations.set([]);
          this.loading.set(false);
          this.error.set(reservationErrorMessage(err));
        },
      });
  }

  protected statusTag(reservation: AdminReservation) {
    return STATUS_TAGS[reservation.status];
  }

  protected secondsLeft(reservation: AdminReservation): number {
    return secondsLeft(reservation.expires_at, this.now());
  }

  protected isOpen(reservation: AdminReservation): boolean {
    return (
      reservation.status === 'ACTIVE' ||
      (reservation.status === 'RESERVED' && this.secondsLeft(reservation) > 0)
    );
  }

  protected openEdit(reservation: AdminReservation): void {
    this.editing.set(reservation);
    this.editVisible.set(true);
  }

  protected replace(updated: AdminReservation): void {
    this.reservations.update((list) => list.map((r) => (r.id === updated.id ? updated : r)));
  }

  protected confirmCancel(reservation: AdminReservation): void {
    const vehicle = reservation.vehicle;
    const who = `${reservation.user.name} ${reservation.user.surname}`;
    const what = `${vehicleName(vehicle)} (${formatPlate(vehicle.plate)})`;
    const message =
      reservation.status === 'ACTIVE'
        ? `La corsa di ${who} su ${what} è in corso: verrà interrotta senza alcun addebito. Continuare?`
        : `Annullare la prenotazione di ${who} su ${what}? Il veicolo tornerà disponibile.`;
    this.confirmationService.confirm({
      header: reservation.status === 'ACTIVE' ? 'Interrompi corsa' : 'Annulla prenotazione',
      message,
      icon: 'pi pi-exclamation-triangle',
      acceptLabel: reservation.status === 'ACTIVE' ? 'Interrompi corsa' : 'Annulla prenotazione',
      rejectLabel: 'Indietro',
      acceptButtonProps: { severity: 'danger', icon: 'pi pi-times' },
      rejectButtonProps: { severity: 'secondary', text: true },
      defaultFocus: 'reject',
      accept: () => this.cancel(reservation),
    });
  }

  private cancel(reservation: AdminReservation): void {
    this.cancellingId.set(reservation.id);
    this.reservationService
      .adminCancel(reservation.id)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (updated) => {
          this.cancellingId.set(null);
          this.replace(updated);
          this.messageService.add({
            severity: 'success',
            summary: 'Prenotazione annullata',
            detail: `#${updated.id} · ${formatPlate(updated.vehicle.plate)}`,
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
