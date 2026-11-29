import { FormControl, FormGroup } from '@angular/forms';
import {
  italianPhoneValidator,
  passwordsMatchValidator,
  personNameValidator,
  strictEmailValidator,
  strongPasswordValidator,
} from './auth.validators';

describe('Auth validators', () => {
  it('validates strict lowercase emails', () => {
    const validator = strictEmailValidator();
    expect(validator(new FormControl('mario.rossi@example.com'))).toBeNull();
    expect(validator(new FormControl('Mario@example.com'))).toEqual({ strictEmail: true });
    expect(validator(new FormControl(' mario@example.com'))).toEqual({ strictEmail: true });
    expect(validator(new FormControl('a@b.c'))).toEqual({ strictEmail: true });
  });

  it('validates Italian person names', () => {
    const validator = personNameValidator();
    expect(validator(new FormControl('Mario'))).toBeNull();
    expect(validator(new FormControl("  D'Angelo  "))).toBeNull();
    expect(validator(new FormControl('De Luca'))).toBeNull();
    expect(validator(new FormControl('mario'))).toEqual({ personName: true });
    expect(validator(new FormControl('Mario123'))).toEqual({ personName: true });
  });

  it('validates Italian phone numbers', () => {
    const validator = italianPhoneValidator();
    expect(validator(new FormControl('3331234567'))).toBeNull();
    expect(validator(new FormControl('+393331234567'))).toBeNull();
    expect(validator(new FormControl('0984123456'))).toBeNull();
    expect(validator(new FormControl('+441234567890'))).toEqual({ italianPhone: true });
    expect(validator(new FormControl('333 1234567'))).toEqual({ italianPhone: true });
  });

  it('validates strong passwords and matching confirmation', () => {
    const pwdValidator = strongPasswordValidator();
    expect(pwdValidator(new FormControl('Sicura2026!@#'))).toBeNull();
    expect(pwdValidator(new FormControl('Short1!'))).toEqual({ strongPasswordLength: true });
    expect(pwdValidator(new FormControl('solo_minuscole_1!'))).toEqual({ strongPasswordWeak: true });

    const group = new FormGroup(
      {
        password1: new FormControl('Sicura2026!@#'),
        password2: new FormControl('Diversa2026!@#'),
      },
      { validators: [passwordsMatchValidator('password1', 'password2')] },
    );
    expect(group.hasError('passwordMismatch')).toBe(true);
    group.controls.password2.setValue('Sicura2026!@#');
    expect(group.hasError('passwordMismatch')).toBe(false);
  });
});
