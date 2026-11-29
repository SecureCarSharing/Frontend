import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';

const EMAIL_RE = /^[a-z0-9]+(?:[._-][a-z0-9]+)*@[a-z0-9]+(?:-[a-z0-9]+)*(?:\.[a-z0-9]+(?:-[a-z0-9]+)*)*\.[a-z]{2,10}$/;
const PERSON_NAME_RE = /^(?:[A-ZÀ-ÖØ-Þ][a-zà-öø-ÿ]+|[A-ZÀ-ÖØ-Þ](?='))(?:[ '][A-ZÀ-ÖØ-Þ][a-zà-öø-ÿ]+)*$/;
const ITALIAN_PHONE_RE = /^(?:\+39)?(?:3[1-9][0-9]{8}|0[1-9][0-9]{6,9})$/;
const PASSWORD_ALLOWED_RE = /^[A-Za-z0-9@$!%*?&#._-]+$/;
const UPPER_RE = /[A-Z]/;
const LOWER_RE = /[a-z]/;
const DIGIT_RE = /[0-9]/;
const SPECIAL_RE = /[@$!%*?&#._-]/;

export function strictEmailValidator(): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    const value = control.value;
    if (typeof value !== 'string' || value.length === 0) {
      return null;
    }
    if (value.length < 6 || value.length > 100 || !EMAIL_RE.test(value)) {
      return { strictEmail: true };
    }
    return null;
  };
}

export function personNameValidator(): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    const value = control.value;
    if (typeof value !== 'string' || value.length === 0) {
      return null;
    }
    const trimmed = value.trim();
    if (trimmed.length < 2 || trimmed.length > 50 || !PERSON_NAME_RE.test(trimmed)) {
      return { personName: true };
    }
    return null;
  };
}

export function italianPhoneValidator(): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    const value = control.value;
    if (typeof value !== 'string' || value.length === 0) {
      return null;
    }
    if (value.length < 8 || value.length > 14 || !ITALIAN_PHONE_RE.test(value)) {
      return { italianPhone: true };
    }
    return null;
  };
}

export function strongPasswordValidator(): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    const value = control.value;
    if (typeof value !== 'string' || value.length === 0) {
      return null;
    }
    if (value.length < 12 || value.length > 64) {
      return { strongPasswordLength: true };
    }
    if (!PASSWORD_ALLOWED_RE.test(value)) {
      return { strongPasswordChars: true };
    }
    if (!UPPER_RE.test(value) || !LOWER_RE.test(value) || !DIGIT_RE.test(value) || !SPECIAL_RE.test(value)) {
      return { strongPasswordWeak: true };
    }
    return null;
  };
}

export function loginPasswordValidator(): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    const value = control.value;
    if (typeof value !== 'string' || value.length === 0) {
      return null;
    }
    if (value.length > 64) {
      return { maxLength: true };
    }
    return null;
  };
}

export function passwordsMatchValidator(
  passwordField = 'password1',
  confirmField = 'password2',
): ValidatorFn {
  return (group: AbstractControl): ValidationErrors | null => {
    const p1 = group.get(passwordField)?.value;
    const p2 = group.get(confirmField)?.value;
    if (!p1 || !p2) {
      return null;
    }
    return p1 === p2 ? null : { passwordMismatch: true };
  };
}
