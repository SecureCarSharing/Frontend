import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { MessageService } from 'primeng/api';
import { ButtonModule } from 'primeng/button';
import { CardModule } from 'primeng/card';
import { InputTextModule } from 'primeng/inputtext';
import { MessageModule } from 'primeng/message';
import { TagModule } from 'primeng/tag';

import { UserReservation } from '../reservation.model';
import { ReservationService } from '../reservation.service';

@Component({
  selector: 'app-end-reservation',
  imports: [ReactiveFormsModule, RouterLink, CardModule, InputTextModule, ButtonModule, MessageModule, TagModule],
  templateUrl: './end-reservation.html',
  styleUrl: './end-reservation.css',
})
export class EndReservation implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly reservations = inject(ReservationService);
  private readonly messages = inject(MessageService);

  protected readonly loading = signal(false);
  protected readonly submitting = signal(false);
  protected readonly errorMessage = signal<string | null>(null);
  protected readonly activeReservation = signal<UserReservation | null>(null);
  protected readonly completedReservation = signal<UserReservation | null>(null);

  protected readonly formattedTotal = computed(() => {
    const cents = this.completedReservation()?.total_cents;
    if (cents == null) {
      return null;
    }
    return `${(cents / 100).toFixed(2)} €`;
  });

  protected readonly form = this.fb.nonNullable.group({
    street: ['', [Validators.required, Validators.maxLength(120)]],
    city: ['', [Validators.required, Validators.maxLength(80)]],
    zip_code: ['', [Validators.required, Validators.pattern(/^\d{5}$/)]],
  });

  ngOnInit(): void {
    this.loadActiveReservation();
  }

  protected loadActiveReservation(): void {
    this.loading.set(true);
    this.errorMessage.set(null);
    this.reservations.listMine().subscribe({
      next: (items) => {
        const active = items.find((item) => item.status === 'ACTIVE') ?? null;
        this.activeReservation.set(active);
        this.loading.set(false);
      },
      error: () => {
        this.errorMessage.set('Impossibile recuperare la prenotazione attiva.');
        this.loading.set(false);
      },
    });
  }

  protected submit(): void {
    const current = this.activeReservation();
    if (!current) {
      return;
    }
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const raw = this.form.getRawValue();
    this.submitting.set(true);
    this.errorMessage.set(null);

    this.reservations
      .end(current.id, {
        street: raw.street.trim(),
        city: raw.city.trim(),
        zip_code: raw.zip_code.trim(),
      })
      .subscribe({
        next: (completed) => {
          this.submitting.set(false);
          this.activeReservation.set(null);
          this.completedReservation.set(completed);
          this.messages.add({
            severity: 'success',
            summary: 'Noleggio terminato',
            detail: 'Posizione del veicolo aggiornata con successo.',
          });
        },
        error: (err: unknown) => {
          this.submitting.set(false);
          if (err instanceof HttpErrorResponse && err.status === 409) {
            this.errorMessage.set('La prenotazione non può essere terminata.');
          } else if (err instanceof HttpErrorResponse && err.status === 400) {
            this.errorMessage.set('Indirizzo di rilascio non valido.');
          } else {
            this.errorMessage.set('Errore durante la chiusura del noleggio.');
          }
        },
      });
  }
}
