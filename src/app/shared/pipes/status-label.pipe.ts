// CAS D'UTILISATION PIPE : transformer une valeur pour l'affichage.
// 'IN_REVIEW' (valeur technique de l'API) devient « En traitement » (texte humain).
// Analogie : un interprète. La donnée ne change pas, seule sa présentation change.
//
// Pipe PUR (par défaut) : Angular ne le recalcule que si l'entrée change.
// C'est très performant, et c'est pourquoi un pipe ne doit jamais avoir d'effet de bord.
import { Pipe, PipeTransform } from '@angular/core';
import { RequestStatus, STATUS_LABELS } from '../../core/models';

@Pipe({ name: 'statusLabel' })
export class StatusLabelPipe implements PipeTransform {
  transform(status: RequestStatus | string | null | undefined): string {
    if (!status) return '';
    return STATUS_LABELS[status as RequestStatus] ?? status;
  }
}
