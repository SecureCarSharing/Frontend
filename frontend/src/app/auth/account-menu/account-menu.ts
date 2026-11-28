import { Component, inject } from '@angular/core';
import { MenuItem } from 'primeng/api';
import { ButtonModule } from 'primeng/button';
import { MenuModule } from 'primeng/menu';

import { AuthService } from '../auth.service';

@Component({
  selector: 'app-account-menu',
  imports: [ButtonModule, MenuModule],
  template: `
    @if (auth.loggedIn()) {
      <p-button
        [outlined]="true"
        aria-haspopup="true"
        aria-controls="account-menu"
        (onClick)="menu.toggle($event)"
      >
        <i class="pi pi-user" aria-hidden="true"></i>
        <span>Account</span>
        <i class="pi pi-chevron-down chevron" aria-hidden="true"></i>
      </p-button>
    } @else {
      <p-button label="Login" icon="pi pi-sign-in" (onClick)="auth.login()" />
    }
    <p-menu #menu id="account-menu" [model]="items" [popup]="true" appendTo="body" />
  `,
  styles: `
    :host {
      display: inline-flex;
    }

    .chevron {
      font-size: 0.75rem;
    }
  `,
})
export class AccountMenu {
  protected readonly auth = inject(AuthService);

  protected readonly items: MenuItem[] = [{ label: 'Gestione Flotta', icon: 'pi pi-car', routerLink: '/flotta' }];
}
