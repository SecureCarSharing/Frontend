import { Component, OnInit, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { MessageService } from 'primeng/api';
import { ButtonModule } from 'primeng/button';
import { CardModule } from 'primeng/card';
import { InputTextModule } from 'primeng/inputtext';
import { MessageModule } from 'primeng/message';

import { AuthService } from '../auth.service';
import { italianPhoneValidator, personNameValidator } from '../auth.validators';

@Component({
  selector: 'app-profile',
  imports: [ReactiveFormsModule, RouterLink, CardModule, InputTextModule, ButtonModule, MessageModule],
  templateUrl: './profile.html',
  styleUrl: './profile.css',
})
export class Profile implements OnInit {
  private readonly fb = inject(FormBuilder);
  protected readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly messages = inject(MessageService);

  protected readonly loading = signal(false);
  protected readonly errorMessage = signal<string | null>(null);

  protected readonly form = this.fb.nonNullable.group({
    name: ['', [Validators.required, personNameValidator()]],
    surname: ['', [Validators.required, personNameValidator()]],
    phone: ['', [Validators.required, italianPhoneValidator()]],
  });

  ngOnInit(): void {
    const existing = this.auth.user();
    if (existing) {
      this.patchFromProfile(existing);
    }
    this.auth.loadProfile().subscribe({
      next: (profile) => this.patchFromProfile(profile),
      error: () => this.errorMessage.set('Impossibile caricare il profilo.'),
    });
  }

  protected save(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const raw = this.form.getRawValue();
    this.loading.set(true);
    this.errorMessage.set(null);

    this.auth
      .updateProfile({
        name: raw.name.trim(),
        surname: raw.surname.trim(),
        phone: raw.phone,
      })
      .subscribe({
        next: () => {
          this.loading.set(false);
          this.messages.add({
            severity: 'success',
            summary: 'Profilo aggiornato',
            detail: 'I tuoi dati sono stati salvati.',
          });
        },
        error: () => {
          this.loading.set(false);
          this.errorMessage.set('Impossibile aggiornare il profilo.');
        },
      });
  }

  protected logout(): void {
    this.auth.logout().subscribe(() => {
      this.messages.add({
        severity: 'info',
        summary: 'Disconnesso',
        detail: 'Sessione terminata.',
      });
      void this.router.navigate(['/']);
    });
  }

  private patchFromProfile(profile: { name: string; surname: string; phone: string | null }): void {
    this.form.patchValue({
      name: profile.name,
      surname: profile.surname,
      phone: profile.phone ?? '',
    });
  }
}
