// COMPOSANT PARTAGÉ : message « rien à afficher » / « chargement »,
// avec une zone optionnelle pour une action (projection de contenu).
// <app-empty-state message="Aucune demande.">
//   <a routerLink="/requests/new">Créer ma première demande</a>
// </app-empty-state>
import { Component, input } from '@angular/core';

@Component({
  selector: 'app-empty-state',
  template: `
    <div class="empty" role="status">
      <p>{{ message() }}</p>
      <ng-content />
    </div>
  `,
})
export class EmptyStateComponent {
  readonly message = input.required<string>();
}
