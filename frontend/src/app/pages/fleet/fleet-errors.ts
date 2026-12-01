import { HttpErrorResponse } from '@angular/common/http';

export function fleetErrorMessage(err: HttpErrorResponse): string | null {
  switch (err.status) {
    case 0:
      return 'Impossibile contattare il server. Verifica che il backend sia avviato.';
    case 401:
      return 'Sessione scaduta: accedi di nuovo.';
    case 403:
      return 'Non hai i permessi per gestire la flotta: serve un account amministratore.';
    default:
      return null;
  }
}
