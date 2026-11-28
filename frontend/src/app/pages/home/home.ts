import { Component, DestroyRef, OnInit, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { HttpErrorResponse } from '@angular/common/http';
import { FormsModule } from '@angular/forms';
import { Subscription } from 'rxjs';
import { ButtonModule } from 'primeng/button';
import { IconFieldModule } from 'primeng/iconfield';
import { IftaLabelModule } from 'primeng/iftalabel';
import { InputIconModule } from 'primeng/inputicon';
import { InputTextModule } from 'primeng/inputtext';
import { MessageModule } from 'primeng/message';
import { TableModule } from 'primeng/table';
import { TagModule } from 'primeng/tag';

import { Vehicle, VehicleFilterKey, VehicleFilters } from '../../vehicles/vehicle.model';
import { VehicleService, formatPlate } from '../../vehicles/vehicle.service';
import { ReservationDialog } from '../../reservations/reservation-dialog/reservation-dialog';
import { AccountMenu } from '../../auth/account-menu/account-menu';

/** Filtri mostrati nella homepage (la targa è supportata dal backend ma non esposta qui). */
type HomeFilterKey = Exclude<VehicleFilterKey, 'plate'>;
type FieldErrors = Partial<Record<HomeFilterKey, string>>;

@Component({
  selector: 'app-home',
  imports: [
    FormsModule,
    ButtonModule,
    IconFieldModule,
    IftaLabelModule,
    InputIconModule,
    InputTextModule,
    MessageModule,
    TableModule,
    TagModule,
    ReservationDialog,
    AccountMenu,
  ],
  templateUrl: './home.html',
  styleUrl: './home.css',
})
export class Home implements OnInit {
  private readonly vehicleService = inject(VehicleService);
  private readonly destroyRef = inject(DestroyRef);
  private request?: Subscription;

  protected readonly formatPlate = formatPlate;

  // Valori dei campi filtro (corrispondono ai query param di VehicleViewSet).
  protected readonly brand = signal('');
  protected readonly model = signal('');

  protected readonly vehicles = signal<Vehicle[]>([]);
  protected readonly loading = signal(false);
  protected readonly fieldErrors = signal<FieldErrors>({});
  protected readonly generalError = signal<string | null>(null);
  /** Veicolo su cui è stato cliccato, da prenotare nel modale. */
  protected readonly selectedVehicle = signal<Vehicle | null>(null);
  protected readonly reservationVisible = signal(false);

  /** Filtri effettivamente applicati all'ultima ricerca, mostrati come tag. */
  protected readonly activeFilters = signal<{ key: HomeFilterKey; label: string; value: string }[]>(
    [],
  );

  private static readonly LABELS: Record<HomeFilterKey, string> = {
    brand: 'Marca',
    model: 'Modello',
  };

  ngOnInit(): void {
    this.search();
  }

  protected search(): void {
    const filters: VehicleFilters = {
      brand: this.brand(),
      model: this.model(),
    };

    this.request?.unsubscribe();
    this.loading.set(true);
    this.fieldErrors.set({});
    this.generalError.set(null);

    this.request = this.vehicleService
      .list(filters)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (vehicles) => {
          this.vehicles.set(vehicles);
          this.activeFilters.set(
            (Object.keys(Home.LABELS) as HomeFilterKey[])
              .filter((key) => filters[key]?.trim())
              .map((key) => ({ key, label: Home.LABELS[key], value: filters[key]!.trim() })),
          );
          this.loading.set(false);
        },
        error: (err: HttpErrorResponse) => {
          this.vehicles.set([]);
          this.handleError(err);
          this.loading.set(false);
        },
      });
  }

  protected openReservation(vehicle: Vehicle): void {
    this.selectedVehicle.set(vehicle);
    this.reservationVisible.set(true);
  }

  protected reset(): void {
    this.brand.set('');
    this.model.set('');
    this.search();
  }

  protected removeFilter(key: HomeFilterKey): void {
    ({ brand: this.brand, model: this.model })[key].set('');
    this.search();
  }

  private handleError(err: HttpErrorResponse): void {
    // Il backend risponde 400 con { "<filtro>": ["messaggio"] } quando un valore non è valido.
    if (err.status === 400 && err.error && typeof err.error === 'object') {
      const errors: FieldErrors = {};
      for (const key of Object.keys(Home.LABELS) as HomeFilterKey[]) {
        const msg = err.error[key];
        if (msg) {
          errors[key] = Array.isArray(msg) ? msg.join(' ') : String(msg);
        }
      }
      if (Object.keys(errors).length) {
        this.fieldErrors.set(errors);
        return;
      }
    }
    this.generalError.set(
      err.status === 0
        ? 'Impossibile contattare il server. Verifica che il backend sia avviato su localhost:8000.'
        : `Errore nel caricamento dei veicoli (HTTP ${err.status}).`,
    );
  }
}
