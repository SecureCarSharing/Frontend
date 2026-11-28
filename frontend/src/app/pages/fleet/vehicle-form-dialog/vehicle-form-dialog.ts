import { Component, DestroyRef, computed, effect, inject, input, model, output, signal, untracked } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { HttpErrorResponse } from '@angular/common/http';
import {
  AbstractControl,
  NonNullableFormBuilder,
  ReactiveFormsModule,
  ValidationErrors,
  ValidatorFn,
  Validators,
} from '@angular/forms';
import { MessageService } from 'primeng/api';
import { ButtonModule } from 'primeng/button';
import { DialogModule } from 'primeng/dialog';
import { IftaLabelModule } from 'primeng/iftalabel';
import { InputTextModule } from 'primeng/inputtext';
import { MessageModule } from 'primeng/message';

import { Vehicle, VehicleInput } from '../../../vehicles/vehicle.model';
import { VehicleService } from '../../../vehicles/vehicle.service';

const PLATE = /^[A-HJ-NPR-TV-Z]{2}\d{3}[A-HJ-NPR-TV-Z]{2}$/;
const BRAND = /^[A-Za-z][A-Za-z0-9]+(?:(?: |-| & )[A-Za-z0-9]+)*$/;
const MODEL = /^[A-Za-z0-9]+(?:[ -][A-Za-z0-9]+)*$/;

const normalizePlate = (value: string) => value.replace(/[\s-]/g, '').toUpperCase();
const normalizeSpaces = (value: string) => value.trim().split(/\s+/).join(' ');

function patternAfter(normalize: (value: string) => string, pattern: RegExp): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    const value = control.value as string;
    if (!value) return null;
    return pattern.test(normalize(value)) ? null : { format: true };
  };
}

function flattenErrors(value: unknown): string[] {
  if (Array.isArray(value)) return value.flatMap(flattenErrors);
  if (value && typeof value === 'object') return Object.values(value).flatMap(flattenErrors);
  return value == null ? [] : [String(value)];
}

type ServerField = 'plate' | 'brand' | 'model' | 'address';

@Component({
  selector: 'app-vehicle-form-dialog',
  imports: [ReactiveFormsModule, ButtonModule, DialogModule, IftaLabelModule, InputTextModule, MessageModule],
  templateUrl: './vehicle-form-dialog.html',
  styleUrl: './vehicle-form-dialog.css',
})
export class VehicleFormDialog {
  private readonly fb = inject(NonNullableFormBuilder);
  private readonly vehicleService = inject(VehicleService);
  private readonly messageService = inject(MessageService);
  private readonly destroyRef = inject(DestroyRef);

  readonly vehicle = input<Vehicle | null>(null);
  readonly visible = model(false);
  readonly saved = output<Vehicle>();

  protected readonly isEdit = computed(() => !!this.vehicle());
  protected readonly submitting = signal(false);
  protected readonly submitted = signal(false);
  protected readonly serverErrors = signal<Partial<Record<ServerField, string>>>({});
  protected readonly generalError = signal<string | null>(null);

  protected readonly form = this.fb.group({
    plate: this.fb.control('', [Validators.required, patternAfter(normalizePlate, PLATE)]),
    brand: this.fb.control('', [Validators.required, Validators.maxLength(30), patternAfter(normalizeSpaces, BRAND)]),
    model: this.fb.control('', [Validators.required, Validators.maxLength(50), patternAfter(normalizeSpaces, MODEL)]),
    address: this.fb.group({
      street: this.fb.control('', Validators.required),
      city: this.fb.control('', Validators.required),
      zip_code: this.fb.control('', Validators.pattern(/^\d{5}$/)),
    }),
  });

  constructor() {
    effect(() => {
      if (this.visible()) {
        const vehicle = this.vehicle();
        untracked(() => this.resetForm(vehicle));
      }
    });
  }

  protected showError(path: string): boolean {
    const control = this.form.get(path);
    return !!control && control.invalid && (control.touched || this.submitted());
  }

  protected hasError(path: string, error: string): boolean {
    return !!this.form.get(path)?.hasError(error);
  }

  protected close(): void {
    this.visible.set(false);
  }

  protected submit(): void {
    this.submitted.set(true);
    this.serverErrors.set({});
    this.generalError.set(null);
    this.form.markAllAsTouched();
    if (this.form.invalid) return;

    const value = this.form.getRawValue();
    const payload: VehicleInput = {
      plate: normalizePlate(value.plate),
      brand: normalizeSpaces(value.brand),
      model: normalizeSpaces(value.model),
      address: {
        street: value.address.street.trim(),
        city: value.address.city.trim(),
        zip_code: value.address.zip_code.trim(),
      },
    };

    const current = this.vehicle();
    const request = current
      ? this.vehicleService.update(current.id, payload)
      : this.vehicleService.create(payload);

    this.submitting.set(true);
    request.pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: (vehicle) => {
        this.submitting.set(false);
        this.messageService.add({
          severity: 'success',
          summary: current ? 'Veicolo aggiornato' : 'Veicolo aggiunto',
          detail: `${vehicle.brand ?? ''} ${vehicle.model} (${vehicle.plate})`.trim(),
        });
        this.saved.emit(vehicle);
        this.close();
      },
      error: (err: HttpErrorResponse) => {
        this.submitting.set(false);
        this.handleError(err);
      },
    });
  }

  private resetForm(vehicle: Vehicle | null): void {
    this.submitted.set(false);
    this.submitting.set(false);
    this.serverErrors.set({});
    this.generalError.set(null);
    this.form.reset({
      plate: vehicle?.plate ?? '',
      brand: vehicle?.brand ?? '',
      model: vehicle?.model ?? '',
      address: vehicle?.address ?? { street: '', city: '', zip_code: '' },
    });
  }

  private handleError(err: HttpErrorResponse): void {
    if (err.status === 400 && err.error && typeof err.error === 'object') {
      const fields: ServerField[] = ['plate', 'brand', 'model', 'address'];
      const errors: Partial<Record<ServerField, string>> = {};
      const others: string[] = [];
      for (const [key, value] of Object.entries(err.error as Record<string, unknown>)) {
        const text = flattenErrors(value).join(' ');
        if (fields.includes(key as ServerField)) {
          errors[key as ServerField] = text;
        } else {
          others.push(text);
        }
      }
      this.serverErrors.set(errors);
      if (others.length) this.generalError.set(others.join(' '));
      return;
    }
    this.generalError.set(
      err.status === 0
        ? 'Impossibile contattare il server. Verifica che il backend sia avviato.'
        : `Errore durante il salvataggio (HTTP ${err.status}).`,
    );
  }
}
