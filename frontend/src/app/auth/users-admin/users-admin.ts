import { Component, OnInit, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { MessageService } from 'primeng/api';
import { ButtonModule } from 'primeng/button';
import { CardModule } from 'primeng/card';
import { MessageModule } from 'primeng/message';
import { TableModule } from 'primeng/table';
import { TagModule } from 'primeng/tag';

import { AdminUser, UserRole } from '../auth.models';
import { AuthService } from '../auth.service';
import { AdminUserService } from './admin-user.service';

@Component({
  selector: 'app-users-admin',
  imports: [RouterLink, CardModule, TableModule, ButtonModule, TagModule, MessageModule],
  templateUrl: './users-admin.html',
  styleUrl: './users-admin.css',
})
export class UsersAdmin implements OnInit {
  private readonly adminUsers = inject(AdminUserService);
  protected readonly auth = inject(AuthService);
  private readonly messages = inject(MessageService);

  protected readonly users = signal<AdminUser[]>([]);
  protected readonly loading = signal(false);
  protected readonly errorMessage = signal<string | null>(null);
  protected readonly availableRoles: readonly UserRole[] = ['ADMIN', 'FM', 'HR'];

  ngOnInit(): void {
    this.loadUsers();
  }

  protected loadUsers(): void {
    this.loading.set(true);
    this.errorMessage.set(null);
    this.adminUsers.list().subscribe({
      next: (data) => {
        this.users.set(data);
        this.loading.set(false);
      },
      error: () => {
        this.errorMessage.set('Impossibile caricare la lista utenti.');
        this.loading.set(false);
      },
    });
  }

  protected canToggleRole(user: AdminUser, role: UserRole): boolean {
    if (role === 'ADMIN' && !this.auth.isAdmin()) {
      return false;
    }
    if (user.roles.includes('ADMIN') && !this.auth.isAdmin()) {
      return false;
    }
    return true;
  }

  protected toggleRole(user: AdminUser, role: UserRole): void {
    const nextRoles = user.roles.includes(role)
      ? user.roles.filter((r) => r !== role)
      : [...user.roles, role];
    this.adminUsers.update(user.id, { roles: nextRoles }).subscribe({
      next: (updated) => {
        this.users.update((list) => list.map((item) => (item.id === updated.id ? updated : item)));
        this.messages.add({
          severity: 'success',
          summary: 'Permessi aggiornati',
          detail: `Ruoli aggiornati per ${updated.email}.`,
        });
      },
      error: () => {
        this.messages.add({
          severity: 'error',
          summary: 'Operazione non consentita',
          detail: 'Non è stato possibile aggiornare i ruoli di questo utente.',
        });
      },
    });
  }

  protected toggleActive(user: AdminUser): void {
    this.adminUsers.update(user.id, { is_active: !user.is_active }).subscribe({
      next: (updated) => {
        this.users.update((list) => list.map((item) => (item.id === updated.id ? updated : item)));
        this.messages.add({
          severity: 'success',
          summary: 'Stato aggiornato',
          detail: `${updated.email} è ora ${updated.is_active ? 'attivo' : 'disattivato'}.`,
        });
      },
      error: () => {
        this.messages.add({
          severity: 'error',
          summary: 'Operazione non consentita',
          detail: 'Impossibile modificare lo stato di questo utente.',
        });
      },
    });
  }
}
