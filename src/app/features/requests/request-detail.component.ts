// Détail et commentaires. Le backend doit vérifier que l'utilisateur a le droit
// de consulter cette demande : ne jamais faire confiance au seul identifiant URL.
//
// Cas d'utilisation illustrés ici :
// - OBSERVABLE : l'id vient d'un flux (paramMap). switchMap annule le chargement
//   précédent si l'on passe d'une demande à l'autre ; forkJoin lance la demande
//   et ses commentaires EN PARALLÈLE et attend les deux réponses.
// - STORE : après un changement de statut, upsert() met aussi à jour la liste
//   et le tableau de bord, sans recharger.
// - DIRECTIVES : *appHasRole (structurelle) et [appCopy] (attribut + Promise).
// - PIPES : statusLabel, timeAgo, date.
import { Component, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { EMPTY, catchError, finalize, forkJoin, map, switchMap, tap } from 'rxjs';
import { RequestService } from '../../core/services/request.service';
import { RequestStore } from '../../core/stores/request.store';
import { RequestComment, RequestStatus, STATUSES, UniversityRequest } from '../../core/models';
import { StatusLabelPipe } from '../../shared/pipes/status-label.pipe';
import { TimeAgoPipe } from '../../shared/pipes/time-ago.pipe';
import { HasRoleDirective } from '../../shared/directives/has-role.directive';
import { CopyToClipboardDirective } from '../../shared/directives/copy-to-clipboard.directive';
import { PageHeaderComponent } from '../../shared/components/page-header/page-header.component';
import { StatusBadgeComponent } from '../../shared/components/status-badge/status-badge.component';
import { EmptyStateComponent } from '../../shared/components/empty-state/empty-state.component';

@Component({
  imports: [
    DatePipe, RouterLink, ReactiveFormsModule, StatusLabelPipe, TimeAgoPipe, HasRoleDirective,
    CopyToClipboardDirective, PageHeaderComponent, StatusBadgeComponent, EmptyStateComponent,
  ],
  template: `
    <app-page-header
      kicker="DOSSIER UNIVERSITAIRE"
      title="Détail de la demande"
      [subtitle]="item() ? 'Référence : ' + item()!.reference : ''"
    >
      <a routerLink="/requests">← Retour</a>
    </app-page-header>

    @if (error()) {
      <p class="error" role="alert">{{ error() }}</p>
    }

    @if (item(); as r) {
      <section class="panel detail">
        <div class="panel-title">
          <h2>{{ r.subject }}</h2>
          <app-status-badge [status]="r.status" />
        </div>
        <div class="meta">
          <p>
            <small>RÉFÉRENCE</small>
            <b>
              {{ r.reference }}
              <button type="button" class="copy-btn" [appCopy]="r.reference" (copied)="onCopied($event)">⧉</button>
            </b>
          </p>
          <p><small>TYPE</small><b>{{ r.typeName }}</b></p>
          <p><small>DEMANDEUR</small><b>{{ r.requesterName }}</b></p>
          <p><small>DÉPOSÉE</small><b [title]="r.createdAt | date: 'dd/MM/yyyy HH:mm'">{{ r.createdAt | timeAgo }}</b></p>
          <p><small>AGENT</small><b>{{ r.assignedAgentName ?? 'Non affecté' }}</b></p>
        </div>
        @if (info()) {
          <p class="success" role="status">{{ info() }}</p>
        }
        <h3>Description</h3>
        <p class="description">{{ r.description }}</p>

        <!-- Affiché aux agents et admins seulement (confort). L'API revérifie le rôle. -->
        <div *appHasRole="['ADMIN', 'AGENT']">
          <label for="new-status">Modifier le statut</label>
          <div class="inline">
            <select id="new-status" #s [value]="r.status">
              @for (st of statuses; track st) {
                <option [value]="st">{{ st | statusLabel }}</option>
              }
            </select>
            <button class="primary" [disabled]="saving()" (click)="update(s.value)">Enregistrer</button>
          </div>
        </div>
      </section>

      <section class="panel comments">
        <h2>Échanges ({{ comments().length }})</h2>
        @for (c of comments(); track c.id) {
          <article>
            <b>{{ c.authorName }}</b>
            <small [title]="c.createdAt | date: 'dd/MM/yyyy HH:mm'">{{ c.createdAt | timeAgo }}</small>
            <p>{{ c.content }}</p>
          </article>
        } @empty {
          <p class="muted-line">Aucun échange pour le moment.</p>
        }
        <form [formGroup]="form" (ngSubmit)="add()">
          <label for="comment">Ajouter un commentaire</label>
          <textarea id="comment" rows="3" formControlName="content"></textarea>
          <button class="primary" [disabled]="form.invalid || sending()">Envoyer</button>
        </form>
      </section>
    } @else if (!error()) {
      <app-empty-state message="Chargement..." />
    }
  `,
})
export class RequestDetailComponent {
  private route = inject(ActivatedRoute);
  private service = inject(RequestService);
  private store = inject(RequestStore);
  private fb = inject(FormBuilder);

  protected readonly statuses = STATUSES;
  protected readonly item = signal<UniversityRequest | null>(null);
  protected readonly comments = signal<RequestComment[]>([]);
  protected readonly error = signal('');
  protected readonly info = signal('');
  protected readonly sending = signal(false);
  protected readonly saving = signal(false);
  protected readonly form = this.fb.nonNullable.group({ content: ['', Validators.required] });
  private id = 0;

  constructor() {
    this.route.paramMap
      .pipe(
        map(params => Number(params.get('id'))),
        tap(id => {
          this.id = id;
          this.item.set(null);
          this.error.set('');
        }),
        // switchMap : si l'id change avant la fin, l'ancien chargement est annulé.
        switchMap(id =>
          // forkJoin : deux appels en parallèle, une seule réponse quand les deux sont finis.
          forkJoin({ request: this.service.get(id), comments: this.service.comments(id) }).pipe(
            catchError(e => {
              this.error.set(e.error?.message ?? 'Accès impossible.');
              return EMPTY; // on garde le flux vivant pour le prochain id
            })
          )
        ),
        takeUntilDestroyed() // désabonnement automatique à la destruction du composant
      )
      .subscribe(({ request, comments }) => {
        this.item.set(request);
        this.comments.set(comments);
      });
  }

  update(value: string): void {
    this.saving.set(true);
    this.service
      .changeStatus(this.id, value as RequestStatus)
      .pipe(finalize(() => this.saving.set(false)))
      .subscribe({
        next: r => {
          this.item.set(r);
          this.store.upsert(r); // la liste et le tableau de bord sont à jour aussi
          this.flash('Statut mis à jour.');
        },
        error: e => this.error.set(e.error?.message ?? 'Modification refusée.'),
      });
  }

  add(): void {
    if (this.form.invalid) return;
    this.sending.set(true);
    this.service
      .addComment(this.id, this.form.getRawValue().content)
      .pipe(finalize(() => this.sending.set(false)))
      .subscribe({
        next: c => {
          this.comments.update(list => [...list, c]);
          this.form.reset();
        },
        error: e => this.error.set(e.error?.message ?? 'Envoi impossible.'),
      });
  }

  onCopied(ok: boolean): void {
    this.flash(ok ? 'Référence copiée.' : 'Copie impossible dans ce navigateur.');
  }

  private flash(message: string): void {
    this.info.set(message);
    setTimeout(() => this.info.set(''), 2500);
  }
}
