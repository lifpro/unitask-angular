// COMPOSANT PARTAGÉ : une carte d'indicateur du tableau de bord.
// <app-stat-card label="En cours" [value]="store.pending()" />
import { Component, input } from '@angular/core';

@Component({
  selector: 'app-stat-card',
  host: { class: 'stat-card' },
  template: `
    <small>{{ label() }}</small>
    <strong>{{ value() }}</strong>
    @if (hint()) {
      <span class="hint">{{ hint() }}</span>
    }
  `,
})
export class StatCardComponent {
  readonly label = input.required<string>();
  readonly value = input.required<number | string>();
  readonly hint = input('');
}
