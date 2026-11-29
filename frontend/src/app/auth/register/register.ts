import { Component, inject, signal } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { MessageService } from 'primeng/api';
import { ButtonModule } from 'primeng/button';
import { CardModule } from 'primeng/card';
import { InputTextModule } from 'primeng/inputtext';
import { MessageModule } from 'primeng/message';
import { PasswordModule } from 'primeng/password';

import { AuthService } from '../auth.service';
import {
  italianPhoneValidator,
  passwordsMatchValidator,
  personNameValidator,
  strictEmailValidator,
  strongPasswordValidator,
} from '../auth.validators';

@Component({
  selector: 'app-register',
  imports: [
    ReactiveFormsModule,
    RouterLink,
    CardModule,
    InputTextModule,
    PasswordModule,
    ButtonModule,
    MessageModule,
  ],
  templateUrl: './register.html',
  styleUrl: './register.css',
})
export class Register {
  private readonly fb = inject(FormBuilder);
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly messages = inject(MessageService);

  protected readonly loading = signal(false);
  protected readonly errorMessage = signal<string | null>(null);

  protected readonly form = this.fb.nonNullable.group(
    {
      name: ['', [Validators.required, personNameValidator()]],
      surname: ['', [Validators.required, personNameValidator()]],
      email: ['', [Validators.required, strictEmailValidator()]],
      phone: ['', [Validators.required, italianPhoneValidator()]],
      password1: ['', [Validators.required, strongPasswordValidator()]],
      password2: ['', [Validators.required]],
    },
    { validators: [passwordsMatchValidator('password1', 'password2')] },
  );

  protected submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const raw = this.form.getRawValue();
    this.loading.set(true);
    this.errorMessage.set(null);

    this.auth
      .register({
        ...raw,
        name: raw.name.trim(),
        surname: raw.surname.trim(),
      })
      .subscribe({
        next: () => {
          this.loading.set(false);
          this.messages.add({
            severity: 'success',
            summary: 'Registrazione completata',
            detail: 'Account creato con successo.',
          });
          void this.router.navigate(['/']);
        },
        error: (err: unknown) => {
          this.loading.set(false);
          if (err instanceof HttpErrorResponse && err.status === 400) {
            this.errorMessage.set('Impossibile completare la registrazione con i dati forniti.');
          } else {
            this.errorMessage.set('Impossibile completare la registrazione al momento.');
          }
        },
      });
  }
}
