// Liste avec recherche et filtre : l'état (liste, filtres, résultat filtré)
// vit dans le RequestStore. Si l'on quitte la page et qu'on revient,
// les filtres saisis sont conservés : c'est l'intérêt d'un état partagé.
// La recherche est « debouncée » dans le store (Signal → Observable → Signal).
import { Component, OnInit, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { STATUSES } from '../../core/models';
import { RequestStore, StatusFilter } from '../../core/stores/request.store';
import { StatusLabelPipe } from '../../shared/pipes/status-label.pipe';
import { PageHeaderComponent } from '../../shared/components/page-header/page-header.component';
import { EmptyStateComponent } from '../../shared/components/empty-state/empty-state.component';
import { RequestTableComponent } from '../../shared/components/request-table/request-table.component';

@Component({
  imports: [RouterLink, StatusLabelPipe, PageHeaderComponent, EmptyStateComponent, RequestTableComponent],
  template: `
    <app-page-header kicker="SUIVI ADMINISTRATIF" title="Demandes" subtitle="Consultez les dossiers et leur statut.">
      <a class="primary linkbtn" routerLink="/requests/new">＋ Nouvelle demande</a>
    </app-page-header>

    <section class="panel">
      <div class="filters">
        <label class="sr-only" for="search">Rechercher</label>
        <input
          id="search"
          placeholder="Rechercher référence ou objet..."
          [value]="store.query()"
          (input)="store.query.set($any($event.target).value)"
        />
        <label class="sr-only" for="status">Statut</label>
        <select id="status" [value]="store.status()" (change)="setStatus($any($event.target).value)">
          <option value="ALL">Tous les statuts</option>
          @for (s of statuses; track s) {
            <option [value]="s">{{ s | statusLabel }}</option>
          }
        </select>
        <button type="button" class="ghost-btn" (click)="store.load(true)" [disabled]="store.loading()">
          ↻ Actualiser
        </button>
      </div>

      @if (store.loading()) {
        <app-empty-state message="Chargement..." />
      } @else if (store.error(); as error) {
        <p class="error">{{ error }}</p>
      } @else if (store.filtered().length === 0) {
        <app-empty-state message="Aucun résultat.">
          <button type="button" class="ghost-btn" (click)="store.resetFilters()">Effacer les filtres</button>
        </app-empty-state>
      } @else {
        <app-request-table [requests]="store.filtered()" />
      }
      <p class="foot">{{ store.filtered().length }} demande(s) sur {{ store.total() }}</p>
    </section>
  `,
})
export class RequestsComponent implements OnInit {
  protected readonly store = inject(RequestStore);
  protected readonly statuses = STATUSES;

  ngOnInit(): void {
    this.store.load();
  }

  protected setStatus(value: string): void {
    this.store.status.set(value as StatusFilter);
  }
}
