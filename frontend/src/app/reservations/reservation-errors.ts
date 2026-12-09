import { HttpErrorResponse } from '@angular/common/http';

function messages(value: unknown): string[] {
  if (Array.isArray(value)) return value.flatMap(messages);
  if (value && typeof value === 'object') return Object.values(value).flatMap(messages);
  return value == null ? [] : [String(value)];
}

export function reservationErrorMessage(err: HttpErrorResponse): string {
  switch (err.status) {
    case 0:
      return 'Impossibile contattare il server. Verifica che il backend sia avviato.';
    case 401:
      return 'Sessione scaduta: accedi di nuovo.';
    case 403:
      return 'Non hai i permessi per gestire le prenotazioni: serve un account amministratore.';
    case 404:
      return 'Prenotazione non trovata.';
    case 400:
      return (
        (typeof err.error === 'object' ? messages(err.error).join(' ') : '') || 'Dati non validi.'
      );
    case 409:
      return (
        messages(err.error?.detail).join(' ') || 'La prenotazione non può più essere modificata.'
      );
    default:
      return `Il server ha risposto con HTTP ${err.status}.`;
  }
}
