// Tableau de bord : il ne charge plus rien lui-même.
// Il LIT le RequestStore (signaux + computed) et assemble des composants partagés.
// Comparer avec la version précédente : plus de signal local, plus de calcul
// de statistiques, plus de tableau copié-collé.
import { Component, OnInit, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { RequestStore } from '../../core/stores/request.store';
import { PageHeaderComponent } from '../../shared/components/page-header/page-header.component';
import { StatCardComponent } from '../../shared/components/stat-card/stat-card.component';
import { EmptyStateComponent } from '../../shared/components/empty-state/empty-state.component';
import { RequestTableComponent } from '../../shared/components/request-table/request-table.component';

@Component({
  imports: [RouterLink, PageHeaderComponent, StatCardComponent, EmptyStateComponent, RequestTableComponent],
  template: `
    <app-page-header
      kicker="VUE D'ENSEMBLE"
      title="Tableau de bord"
      [subtitle]="'Bonjour ' + (auth.user()?.firstName ?? '') + ', voici vos démarches.'"
    >
      <a class="primary linkbtn" routerLink="/requests/new">＋ Nouvelle demande</a>
    </app-page-header>

    <div class="stats">
      <app-stat-card label="Total des demandes" [value]="store.total()" />
      <app-stat-card label="En cours" [value]="store.pending()" hint="Soumises ou en traitement" />
      <app-stat-card label="Terminées / approuvées" [value]="store.done()" />
    </div>

    <section class="panel">
      <div class="panel-title">
        <h2>Demandes récentes</h2>
        <a routerLink="/requests">Tout afficher →</a>
      </div>
      @if (store.loading()) {
        <app-empty-state message="Chargement..." />
      } @else if (store.error(); as error) {
        <p class="error">{{ error }}</p>
      } @else if (store.total() === 0) {
        <app-empty-state message="Aucune demande pour l'instant.">
          <a routerLink="/requests/new">Créer ma première demande</a>
        </app-empty-state>
      } @else {
        <app-request-table [requests]="store.recent()" linkLabel="Détails" />
      }
    </section>
  `,
})
export class DashboardComponent implements OnInit {
  protected readonly store = inject(RequestStore);
  protected readonly auth = inject(AuthService);

  ngOnInit(): void {
    // Le store ne refait pas l'appel si les données sont déjà là.
    this.store.load();
  }
}
