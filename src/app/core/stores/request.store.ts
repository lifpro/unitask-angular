// CAS D'UTILISATION STORE (+ SIGNAL + OBSERVABLE)
// -----------------------------------------------------------------------------
// Un store est un service qui détient l'ÉTAT partagé d'une fonctionnalité :
// la liste des demandes, son état de chargement, les filtres, et les valeurs
// calculées (statistiques, liste filtrée). Les composants le LISENT et lui
// DEMANDENT des changements ; ils ne gardent plus chacun leur copie.
//
// Analogie : le tableau d'affichage de la scolarité. Une seule feuille à jour,
// que tout le monde consulte, au lieu de dix photocopies qui vieillissent.
//
// Règles suivies ici :
// 1. État privé en écriture (signal), exposé en lecture seule (asReadonly).
// 2. Valeurs dérivées avec computed() : jamais stockées deux fois.
// 3. Effets de bord (HTTP) dans des méthodes explicites : load(), upsert()...
// 4. Le store ne connaît pas le HTML : il est testable sans afficher de page.
import { Injectable, computed, effect, inject, signal, untracked } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { Observable, debounceTime, distinctUntilChanged, finalize } from 'rxjs';
import { DONE_STATUSES, PENDING_STATUSES, RequestStatus, UniversityRequest } from '../models';
import { AuthService } from '../services/auth.service';
import { RequestService } from '../services/request.service';

export type StatusFilter = RequestStatus | 'ALL';

@Injectable({ providedIn: 'root' })
export class RequestStore {
  private api = inject(RequestService);
  private auth = inject(AuthService);

  // ---------- 1. État privé (seul le store écrit dedans) ----------
  private readonly _items = signal<UniversityRequest[]>([]);
  private readonly _loading = signal(false);
  private readonly _error = signal<string | null>(null);
  private loaded = false;

  // ---------- Filtres : modifiables par l'écran de liste ----------
  readonly query = signal('');
  readonly status = signal<StatusFilter>('ALL');

  // ---------- 2. Lecture seule pour les composants ----------
  readonly items = this._items.asReadonly();
  readonly loading = this._loading.asReadonly();
  readonly error = this._error.asReadonly();

  // ---------- 3. Valeurs dérivées (computed) ----------
  readonly total = computed(() => this._items().length);
  readonly pending = computed(() => this._items().filter(r => PENDING_STATUSES.includes(r.status)).length);
  readonly done = computed(() => this._items().filter(r => DONE_STATUSES.includes(r.status)).length);
  readonly recent = computed(() =>
    [...this._items()].sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 5)
  );

  /**
   * Pont Signal → Observable → Signal :
   * on attend 250 ms que l'utilisateur ait fini de taper avant de filtrer
   * (debounceTime), et on ignore une valeur identique (distinctUntilChanged).
   * Analogie : l'ascenseur qui attend que plus personne n'entre avant de fermer.
   */
  private readonly debouncedQuery = toSignal(
    toObservable(this.query).pipe(debounceTime(250), distinctUntilChanged()),
    { initialValue: '' }
  );

  readonly filtered = computed(() => {
    const q = this.debouncedQuery().trim().toLowerCase();
    const s = this.status();
    return this._items().filter(
      r => (s === 'ALL' || r.status === s) && (!q || `${r.reference} ${r.subject}`.toLowerCase().includes(q))
    );
  });

  constructor() {
    // Quand l'utilisateur change (déconnexion, autre compte), on vide le store :
    // sinon le compte suivant verrait un instant les demandes du précédent.
    effect(() => {
      this.auth.user();
      untracked(() => this.reset());
    });
  }

  // ---------- 4. Actions ----------
  /** Charge les demandes selon le rôle. Ne refait pas l'appel si déjà chargé (sauf force). */
  load(force = false): void {
    if ((this.loaded && !force) || this._loading()) return;
    this._loading.set(true);
    this._error.set(null);
    this.sourceForRole()
      .pipe(finalize(() => this._loading.set(false)))
      .subscribe({
        next: items => {
          this._items.set(items);
          this.loaded = true;
        },
        error: e => this._error.set(e.error?.message ?? 'Chargement des demandes impossible.'),
      });
  }

  /** Ajoute ou remplace une demande (après création ou changement de statut). */
  upsert(request: UniversityRequest): void {
    this._items.update(list =>
      list.some(r => r.id === request.id)
        ? list.map(r => (r.id === request.id ? request : r))
        : [request, ...list]
    );
  }

  resetFilters(): void {
    this.query.set('');
    this.status.set('ALL');
  }

  reset(): void {
    this._items.set([]);
    this._error.set(null);
    this.loaded = false;
    this.resetFilters();
  }

  private sourceForRole(): Observable<UniversityRequest[]> {
    if (this.auth.hasRole(['ADMIN'])) return this.api.all();
    if (this.auth.hasRole(['AGENT'])) return this.api.assigned();
    return this.api.mine();
  }
}
