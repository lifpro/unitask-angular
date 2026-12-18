// CAS D'UTILISATION PIPE AVEC PARAMÈTRE OPTIONNEL : date relative.
// {{ c.createdAt | timeAgo }} affiche « il y a 3 heures ».
// L'API Intl du navigateur gère la langue : pas de bibliothèque externe.
//
// Attention, pipe PUR : la valeur n'est pas recalculée toute seule avec le temps.
// Si la page reste ouverte une heure, « il y a 2 minutes » ne bouge pas.
// C'est acceptable ici ; sinon il faudrait un pipe impur ou un signal d'horloge.
import { Pipe, PipeTransform } from '@angular/core';

const UNITS: [Intl.RelativeTimeFormatUnit, number][] = [
  ['year', 60 * 60 * 24 * 365],
  ['month', 60 * 60 * 24 * 30],
  ['week', 60 * 60 * 24 * 7],
  ['day', 60 * 60 * 24],
  ['hour', 60 * 60],
  ['minute', 60],
];

@Pipe({ name: 'timeAgo' })
export class TimeAgoPipe implements PipeTransform {
  private readonly rtf = new Intl.RelativeTimeFormat('fr', { numeric: 'auto' });

  transform(value: string | Date | null | undefined, now: Date = new Date()): string {
    if (!value) return '';
    const date = value instanceof Date ? value : new Date(value);
    if (isNaN(date.getTime())) return '';
    const seconds = Math.round((date.getTime() - now.getTime()) / 1000);
    for (const [unit, size] of UNITS) {
      if (Math.abs(seconds) >= size) return this.rtf.format(Math.round(seconds / size), unit);
    }
    return 'à l’instant';
  }
}
