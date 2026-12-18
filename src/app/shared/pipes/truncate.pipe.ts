// CAS D'UTILISATION PIPE AVEC ARGUMENTS : {{ texte | truncate:40 }}
// Coupe proprement un texte trop long pour une cellule de tableau.
import { Pipe, PipeTransform } from '@angular/core';

@Pipe({ name: 'truncate' })
export class TruncatePipe implements PipeTransform {
  transform(value: string | null | undefined, max = 50, suffix = '…'): string {
    if (!value) return '';
    return value.length <= max ? value : value.slice(0, max).trimEnd() + suffix;
  }
}
