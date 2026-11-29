import { FormControl, FormGroup } from '@angular/forms';

import {
  italianPhoneValidator,
  passwordsMatchValidator,
  personNameValidator,
  strictEmailValidator,
  strongPasswordValidator,
} from './auth.validators';

describe('auth.validators', () => {
  it('validates strict lowercase emails', () => {
    expect(strictEmailValidator(new FormControl('mario.rossi@studenti.unical.it'))).toBeNull();
    expect(strictEmailValidator(new FormControl('Mario@example.com'))).toEqual({
      strictEmail: true,
    });
    expect(strictEmailValidator(new FormControl('a@b.c'))).toEqual({ emailLength: true });
    expect(strictEmailValidator(new FormControl('mario+1@example.com'))).toEqual({
      strictEmail: true,
    });
  });

  it('validates Italian capitalized person names with space and apostrophe', () => {
    expect(personNameValidator(new FormControl('Mario'))).toBeNull();
    expect(personNameValidator(new FormControl("  D'Angelo  "))).toBeNull();
    expect(personNameValidator(new FormControl('De Luca'))).toBeNull();
    expect(personNameValidator(new FormControl('mario'))).toEqual({ personNameFormat: true });
    expect(personNameValidator(new FormControl('A'))).toEqual({ personNameLength: true });
    expect(personNameValidator(new FormControl('Mario123'))).toEqual({ personNameFormat: true });
  });

  it('validates Italian phone numbers with optional +39', () => {
    expect(italianPhoneValidator(new FormControl('3331234567'))).toBeNull();
    expect(italianPhoneValidator(new FormControl('0984123456'))).toBeNull();
    expect(italianPhoneValidator(new FormControl('+393331234567'))).toBeNull();
    expect(italianPhoneValidator(new FormControl('+441234567890'))).toEqual({
      italianPhone: true,
    });
    expect(italianPhoneValidator(new FormControl('333 1234567'))).toEqual({ italianPhone: true });
    expect(italianPhoneValidator(new FormControl('1234567'))).toEqual({ phoneLength: true });
  });

  it('validates strong passwords and password match', () => {
    expect(strongPasswordValidator(new FormControl('Sicura2026!@#'))).toBeNull();
    expect(strongPasswordValidator(new FormControl('Short1!'))).toEqual({ passwordLength: true });
    expect(strongPasswordValidator(new FormControl('Valid1! space'))).toEqual({
      passwordInvalidChars: true,
    });
    expect(strongPasswordValidator(new FormControl('NoSpecial12345'))).toEqual({
      passwordWeak: true,
    });

    const matchingGroup = new FormGroup(
      {
        password1: new FormControl('Sicura2026!@#'),
        password2: new FormControl('Sicura2026!@#'),
      },
      { validators: passwordsMatchValidator },
    );
    expect(matchingGroup.errors).toBeNull();

    const mismatchGroup = new FormGroup(
      {
        password1: new FormControl('Sicura2026!@#'),
        password2: new FormControl('Diversa2026!@#'),
      },
      { validators: passwordsMatchValidator },
    );
    expect(mismatchGroup.errors).toEqual({ passwordsMismatch: true });
  });
});
