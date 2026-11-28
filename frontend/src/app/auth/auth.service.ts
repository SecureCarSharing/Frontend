import { Injectable, signal } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly _loggedIn = signal(false);
  readonly loggedIn = this._loggedIn.asReadonly();

  login(): void {
    this._loggedIn.set(true);
  }
}
