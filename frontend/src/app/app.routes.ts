import { Routes } from '@angular/router';
import { Layout } from './layout/layout';
import { authGuard, guestGuard, roleGuard } from './auth/auth.guard';

export const routes: Routes = [
  {
    path: '',
    component: Layout,
    children: [
      {
        path: '',
        title: 'Veicoli - Car Sharing',
        loadComponent: () => import('./pages/home/home').then((m) => m.Home),
      },
      {
        path: 'flotta',
        title: 'Gestione Veicoli - Car Sharing',
        canActivate: [roleGuard(['ADMIN', 'FM'])],
        loadComponent: () => import('./pages/fleet/fleet').then((m) => m.Fleet),
      },
      {
        path: 'utenti',
        title: 'Gestione Utenti - Car Sharing',
        canActivate: [roleGuard(['ADMIN', 'HR'])],
        loadComponent: () => import('./auth/users-admin/users-admin').then((m) => m.UsersAdmin),
      },
      {
        path: 'prenotazioni',
        title: 'Le mie prenotazioni - Car Sharing',
        canActivate: [authGuard],
        loadComponent: () =>
          import('./pages/my-reservations/my-reservations').then((m) => m.MyReservations),
      },
      {
        path: 'gestione-prenotazioni',
        title: 'Gestione Prenotazioni - Car Sharing',
        canActivate: [authGuard],
        loadComponent: () =>
          import('./pages/manage-reservations/manage-reservations').then(
            (m) => m.ManageReservations,
          ),
      },
      {
        path: 'reservations/end',
        title: 'Fine Prenotazione - Car Sharing',
        canActivate: [authGuard],
        loadComponent: () =>
          import('./reservations/end-reservation/end-reservation').then((m) => m.EndReservation),
      },
      {
        path: 'login',
        title: 'Accedi - Car Sharing',
        canActivate: [guestGuard],
        loadComponent: () => import('./auth/login/login').then((m) => m.Login),
      },
      {
        path: 'register',
        title: 'Registrati - Car Sharing',
        canActivate: [guestGuard],
        loadComponent: () => import('./auth/register/register').then((m) => m.Register),
      },
      {
        path: 'profile',
        title: 'Il mio profilo - Car Sharing',
        canActivate: [authGuard],
        loadComponent: () => import('./auth/profile/profile').then((m) => m.Profile),
      },
    ],
  },
  { path: '**', redirectTo: '' },
];
