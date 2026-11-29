import { HttpErrorResponse } from '@angular/common/http';
import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';

import { AuthService } from '../../../core/services/auth.service';
import {
  italianPhoneValidator,
  passwordsMatchValidator,
  personNameValidator,
  strictEmailValidator,
  strongPasswordValidator,
} from '../../../core/validators/auth.validators';

@Component({
  selector: 'app-register',
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './register.html',
  styleUrl: './register.css',
})
export class Register {
  private readonly fb = inject(FormBuilder);
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);

  protected readonly submitting = signal(false);
  protected readonly errorMessage = signal<string | null>(null);

  protected readonly form = this.fb.nonNullable.group(
    {
      name: ['', [Validators.required, personNameValidator]],
      surname: ['', [Validators.required, personNameValidator]],
      email: ['', [Validators.required, strictEmailValidator]],
      phone: ['', [Validators.required, italianPhoneValidator]],
      password1: ['', [Validators.required, strongPasswordValidator]],
      password2: ['', [Validators.required]],
    },
    { validators: passwordsMatchValidator },
  );

  protected submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.submitting.set(true);
    this.errorMessage.set(null);

    const raw = this.form.getRawValue();
    this.authService
      .register({
        ...raw,
        name: raw.name.trim(),
        surname: raw.surname.trim(),
      })
      .subscribe({
        next: () => {
          this.submitting.set(false);
          void this.router.navigate(['/profile']);
        },
        error: (err: unknown) => {
          this.submitting.set(false);
          if (err instanceof HttpErrorResponse && err.status === 400) {
            this.errorMessage.set('Impossibile completare la registrazione con i dati forniti.');
          } else {
            this.errorMessage.set('Si è verificato un errore durante la registrazione. Riprova.');
          }
        },
      });
  }
}
