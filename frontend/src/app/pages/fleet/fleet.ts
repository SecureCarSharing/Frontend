import { Component, DestroyRef, OnInit, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { HttpErrorResponse } from '@angular/common/http';
import { Router } from '@angular/router';
import { ConfirmationService, MessageService } from 'primeng/api';
import { ButtonModule } from 'primeng/button';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { IconFieldModule } from 'primeng/iconfield';
import { InputIconModule } from 'primeng/inputicon';
import { InputTextModule } from 'primeng/inputtext';
import { MessageModule } from 'primeng/message';
import { Table, TableModule } from 'primeng/table';
import { TooltipModule } from 'primeng/tooltip';

import { AccountMenu } from '../../auth/account-menu/account-menu';
import { Vehicle } from '../../vehicles/vehicle.model';
import { VehicleService, formatPlate } from '../../vehicles/vehicle.service';
import { VehicleFormDialog } from './vehicle-form-dialog/vehicle-form-dialog';

@Component({
  selector: 'app-fleet',
  imports: [
    ButtonModule,
    ConfirmDialogModule,
    IconFieldModule,
    InputIconModule,
    InputTextModule,
    MessageModule,
    TableModule,
    TooltipModule,
    AccountMenu,
    VehicleFormDialog,
  ],
  providers: [ConfirmationService],
  templateUrl: './fleet.html',
  styleUrl: './fleet.css',
})
export class Fleet implements OnInit {
  private readonly vehicleService = inject(VehicleService);
  private readonly confirmationService = inject(ConfirmationService);
  private readonly messageService = inject(MessageService);
  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);

  protected readonly formatPlate = formatPlate;
  protected readonly vehicles = signal<Vehicle[]>([]);
  protected readonly loading = signal(false);
  protected readonly error = signal<string | null>(null);

  protected readonly formVisible = signal(false);
  protected readonly editing = signal<Vehicle | null>(null);

  ngOnInit(): void {
    this.load();
  }

  protected load(): void {
    this.loading.set(true);
    this.error.set(null);
    this.vehicleService
      .list()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (vehicles) => {
          this.vehicles.set(vehicles);
          this.loading.set(false);
        },
        error: (err: HttpErrorResponse) => {
          this.loading.set(false);
          this.error.set(
            err.status === 0
              ? 'Impossibile contattare il server. Verifica che il backend sia avviato.'
              : `Errore nel caricamento della flotta (HTTP ${err.status}).`,
          );
        },
      });
  }

  protected goBack(): void {
    this.router.navigate(['/']);
  }

  protected search(table: Table, event: Event): void {
    table.filterGlobal((event.target as HTMLInputElement).value, 'contains');
  }

  protected openCreate(): void {
    this.editing.set(null);
    this.formVisible.set(true);
  }

  protected openEdit(vehicle: Vehicle): void {
    this.editing.set(vehicle);
    this.formVisible.set(true);
  }

  protected confirmDelete(vehicle: Vehicle): void {
    this.confirmationService.confirm({
      header: 'Elimina veicolo',
      message: `Eliminare ${vehicle.brand ?? ''} ${vehicle.model} (${formatPlate(vehicle.plate)})? L’operazione non può essere annullata.`,
      icon: 'pi pi-exclamation-triangle',
      acceptLabel: 'Elimina',
      rejectLabel: 'Annulla',
      acceptButtonProps: { severity: 'danger', icon: 'pi pi-trash' },
      rejectButtonProps: { severity: 'secondary', text: true },
      defaultFocus: 'reject',
      accept: () => this.delete(vehicle),
    });
  }

  private delete(vehicle: Vehicle): void {
    this.vehicleService
      .remove(vehicle.id)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: () => {
          this.vehicles.update((list) => list.filter((v) => v.id !== vehicle.id));
          this.messageService.add({
            severity: 'success',
            summary: 'Veicolo eliminato',
            detail: formatPlate(vehicle.plate),
          });
        },
        error: (err: HttpErrorResponse) => {
          this.messageService.add({
            severity: 'error',
            summary: 'Eliminazione non riuscita',
            detail:
              err.status === 0
                ? 'Impossibile contattare il server.'
                : `Il backend ha risposto con HTTP ${err.status}.`,
          });
        },
      });
  }
}
