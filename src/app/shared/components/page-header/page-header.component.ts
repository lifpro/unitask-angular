// COMPOSANT PARTAGÉ + PROJECTION DE CONTENU (<ng-content>)
// Chaque écran avait son propre bloc « petit titre / titre / sous-titre / bouton ».
// Ce composant le factorise : les données arrivent par input(), et la zone
// d'actions (bouton, lien retour...) est « projetée » par le parent.
//
// <app-page-header kicker="SUIVI" title="Demandes" subtitle="...">
//   <a class="primary" routerLink="/requests/new">Nouvelle demande</a>
// </app-page-header>
//
// Analogie : un cadre photo vendu vide. Le cadre est toujours le même,
// chacun y glisse sa propre photo (ng-content).
import { Component, input } from '@angular/core';

@Component({
  selector: 'app-page-header',
  template: `
    <div class="heading">
      <div>
        <small>{{ kicker() }}</small>
        <h1>{{ title() }}</h1>
        @if (subtitle()) {
          <p>{{ subtitle() }}</p>
        }
      </div>
      <ng-content />
    </div>
  `,
})
export class PageHeaderComponent {
  readonly kicker = input('');
  readonly title = input.required<string>();
  readonly subtitle = input<string | null | undefined>('');
}
