import { Routes } from '@angular/router';
import { Layout } from './layout/layout';
import { authGuard, guestGuard } from './auth/auth.guard';

export const routes: Routes = [
  {
    path: '',
    component: Layout,
    children: [
      {
        path: '',
        title: 'Veicoli - Car Sharing',
        canActivate: [authGuard],
        loadComponent: () => import('./pages/home/home').then((m) => m.Home),
      },
      {
        path: 'flotta',
        title: 'Gestione Flotta - Car Sharing',
        canActivate: [authGuard],
        loadComponent: () => import('./pages/fleet/fleet').then((m) => m.Fleet),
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
