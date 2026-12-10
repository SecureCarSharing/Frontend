import { Component, computed, inject } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { MenuItem, MessageService } from 'primeng/api';
import { ButtonModule } from 'primeng/button';
import { MenuModule } from 'primeng/menu';

import { AuthService } from '../auth.service';

@Component({
  selector: 'app-account-menu',
  imports: [ButtonModule, MenuModule, RouterLink],
  template: `
    @if (auth.loggedIn()) {
      <p-button
        [outlined]="true"
        aria-haspopup="true"
        aria-controls="account-menu"
        (onClick)="menu.toggle($event)"
      >
        <i class="pi pi-user" aria-hidden="true"></i>
        <span>{{ displayName() }}</span>
        <i class="pi pi-chevron-down chevron" aria-hidden="true"></i>
      </p-button>
    } @else {
      <div class="guest-actions">
        <p-button label="Registrati" icon="pi pi-user-plus" [outlined]="true" routerLink="/register" />
        <p-button label="Login" icon="pi pi-sign-in" routerLink="/login" />
      </div>
    }
    <p-menu #menu id="account-menu" [model]="items()" [popup]="true" appendTo="body" />
  `,
  styles: `
    :host {
      display: inline-flex;
    }

    .guest-actions {
      display: inline-flex;
      gap: 0.5rem;
    }

    .chevron {
      font-size: 0.75rem;
    }
  `,
})
export class AccountMenu {
  protected readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly messages = inject(MessageService);

  protected readonly displayName = computed(() => {
    const user = this.auth.user();
    return user ? `${user.name} ${user.surname}` : 'Account';
  });

  protected readonly items = computed<MenuItem[]>(() => {
    const entries: MenuItem[] = [
      { label: 'Il mio profilo', icon: 'pi pi-id-card', routerLink: '/profile' },
      { label: 'Le mie prenotazioni', icon: 'pi pi-calendar', routerLink: '/prenotazioni' },
      { label: 'Fine Prenotazione', icon: 'pi pi-flag', routerLink: '/reservations/end' },
    ];
    if (this.auth.canManageVehicles()) {
      entries.push({ label: 'Gestione Veicoli', icon: 'pi pi-car', routerLink: '/flotta' });
    }
    if (this.auth.canManageUsers()) {
      entries.push({ label: 'Gestione Utenti', icon: 'pi pi-users', routerLink: '/utenti' });
    }
    if (this.auth.isAdmin()) {
      entries.push({ label: 'Gestione Prenotazioni', icon: 'pi pi-list-check', routerLink: '/gestione-prenotazioni' });
    }
    entries.push({ separator: true });
    entries.push({ label: 'Logout', icon: 'pi pi-sign-out', command: () => this.logout() });
    return entries;
  });

  private logout(): void {
    this.auth.logout().subscribe(() => {
      this.messages.add({
        severity: 'info',
        summary: 'Disconnesso',
        detail: 'Sessione terminata.',
      });
      void this.router.navigate(['/']);
    });
  }
}
