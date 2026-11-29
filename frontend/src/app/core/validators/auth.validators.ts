import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';

const EMAIL_PATTERN =
  /^[a-z0-9]+(?:[._-][a-z0-9]+)*@[a-z0-9]+(?:-[a-z0-9]+)*(?:\.[a-z0-9]+(?:-[a-z0-9]+)*)*\.[a-z]{2,10}$/;
const PERSON_NAME_PATTERN =
  /^(?:[A-ZÀ-ÖØ-Þ][a-zà-öø-ÿ]+|[A-ZÀ-ÖØ-Þ](?='))(?:[ '][A-ZÀ-ÖØ-Þ][a-zà-öø-ÿ]+)*$/;
const ITALIAN_PHONE_PATTERN = /^(?:\+39)?(?:3[1-9][0-9]{8}|0[1-9][0-9]{6,9})$/;
const PASSWORD_ALLOWED_PATTERN = /^[A-Za-z0-9@$!%*?&#._-]+$/;

export const strictEmailValidator: ValidatorFn = (
  control: AbstractControl,
): ValidationErrors | null => {
  const value = control.value;
  if (typeof value !== 'string' || value.length === 0) {
    return null;
  }
  if (value.length < 6 || value.length > 100) {
    return { emailLength: true };
  }
  if (!EMAIL_PATTERN.test(value)) {
    return { strictEmail: true };
  }
  return null;
};

export const personNameValidator: ValidatorFn = (
  control: AbstractControl,
): ValidationErrors | null => {
  const value = control.value;
  if (typeof value !== 'string' || value.length === 0) {
    return null;
  }
  const trimmed = value.trim();
  if (trimmed.length < 2 || trimmed.length > 50) {
    return { personNameLength: true };
  }
  if (!PERSON_NAME_PATTERN.test(trimmed)) {
    return { personNameFormat: true };
  }
  return null;
};

export const italianPhoneValidator: ValidatorFn = (
  control: AbstractControl,
): ValidationErrors | null => {
  const value = control.value;
  if (typeof value !== 'string' || value.length === 0) {
    return null;
  }
  if (value.length < 8 || value.length > 14) {
    return { phoneLength: true };
  }
  if (!ITALIAN_PHONE_PATTERN.test(value)) {
    return { italianPhone: true };
  }
  return null;
};

export const strongPasswordValidator: ValidatorFn = (
  control: AbstractControl,
): ValidationErrors | null => {
  const value = control.value;
  if (typeof value !== 'string' || value.length === 0) {
    return null;
  }
  if (value.length < 12 || value.length > 64) {
    return { passwordLength: true };
  }
  if (!PASSWORD_ALLOWED_PATTERN.test(value)) {
    return { passwordInvalidChars: true };
  }
  const hasUpper = /[A-Z]/.test(value);
  const hasLower = /[a-z]/.test(value);
  const hasDigit = /[0-9]/.test(value);
  const hasSpecial = /[@$!%*?&#._-]/.test(value);
  if (!hasUpper || !hasLower || !hasDigit || !hasSpecial) {
    return { passwordWeak: true };
  }
  return null;
};

export const passwordsMatchValidator: ValidatorFn = (
  group: AbstractControl,
): ValidationErrors | null => {
  const password1 = group.get('password1')?.value;
  const password2 = group.get('password2')?.value;
  if (!password1 || !password2) {
    return null;
  }
  return password1 === password2 ? null : { passwordsMismatch: true };
};
