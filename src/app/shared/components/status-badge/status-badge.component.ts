// COMPOSANT PARTAGÉ « DE PRÉSENTATION » (dumb component) :
// il reçoit une donnée, l'affiche, et c'est tout. Pas de service, pas d'HTTP.
// Il utilise le pipe statusLabel : un composant peut s'appuyer sur un pipe.
//
// <app-status-badge [status]="r.status" />
import { Component, computed, input } from '@angular/core';
import { RequestStatus } from '../../../core/models';
import { StatusLabelPipe } from '../../pipes/status-label.pipe';

@Component({
  selector: 'app-status-badge',
  imports: [StatusLabelPipe],
  template: `<span [class]="cssClass()">{{ status() | statusLabel }}</span>`,
})
export class StatusBadgeComponent {
  readonly status = input.required<RequestStatus>();
  protected readonly cssClass = computed(() => 'badge ' + this.status().toLowerCase());
}
