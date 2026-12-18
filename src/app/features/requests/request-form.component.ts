// Formulaire Reactive Forms : contrôles, validateurs, état de soumission.
//
// Cas d'utilisation illustrés ici :
// - OBSERVABLE → SIGNAL : toSignal(activeTypes$) transforme le flux mis en cache
//   par le service (shareReplay) en signal lisible dans le template.
// - STORE : la demande créée est ajoutée au RequestStore (upsert) ;
//   la liste et le tableau de bord l'affichent sans nouvel appel HTTP.
// - DIRECTIVE : appAutofocus place le curseur dans le premier champ.
import { Component, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { catchError, finalize, of } from 'rxjs';
import { RequestService } from '../../core/services/request.service';
import { RequestStore } from '../../core/stores/request.store';
import { RequestType } from '../../core/models';
import { AutofocusDirective } from '../../shared/directives/autofocus.directive';
import { PageHeaderComponent } from '../../shared/components/page-header/page-header.component';

@Component({
  imports: [ReactiveFormsModule, RouterLink, AutofocusDirective, PageHeaderComponent],
  template: `
    <app-page-header kicker="NOUVEAU DOSSIER" title="Déposer une demande" subtitle="Complétez les informations ci-dessous.">
      <a routerLink="/requests">← Retour</a>
    </app-page-header>

    <section class="panel form-panel">
      <form [formGroup]="form" (ngSubmit)="submit()">
        <label for="subject">Objet *</label>
        <input id="subject" appAutofocus formControlName="subject" placeholder="Ex. Attestation de scolarité" />

        <label for="type">Type de demande *</label>
        <select id="type" formControlName="typeId">
          <option [ngValue]="null">Sélectionner un type</option>
          @for (t of types(); track t.id) {
            <option [ngValue]="t.id">{{ t.name }}</option>
          }
        </select>

        <label for="description">Description détaillée *</label>
        <textarea id="description" rows="6" formControlName="description" placeholder="Expliquez votre demande..."></textarea>

        @if (error()) {
          <p class="error" role="alert">{{ error() }}</p>
        }
        <div class="actions">
          <a routerLink="/requests">Annuler</a>
          <button class="primary" [disabled]="form.invalid || saving()">
            {{ saving() ? 'Envoi...' : 'Soumettre la demande →' }}
          </button>
        </div>
      </form>
    </section>
  `,
})
export class RequestFormComponent {
  private fb = inject(FormBuilder);
  private service = inject(RequestService);
  private store = inject(RequestStore);
  private router = inject(Router);

  protected readonly saving = signal(false);
  protected readonly error = signal('');

  protected readonly types = toSignal(
    this.service.activeTypes$.pipe(
      catchError(() => {
        this.error.set('Chargement des types impossible.');
        return of([] as RequestType[]);
      })
    ),
    { initialValue: [] as RequestType[] }
  );

  protected readonly form = this.fb.nonNullable.group({
    subject: ['', [Validators.required, Validators.maxLength(180)]],
    typeId: this.fb.control<number | null>(null, Validators.required),
    description: ['', Validators.required],
  });

  submit(): void {
    if (this.form.invalid) return;
    const v = this.form.getRawValue();
    if (v.typeId === null) return;
    this.saving.set(true);
    this.service
      .create({ subject: v.subject, description: v.description, typeId: v.typeId })
      .pipe(finalize(() => this.saving.set(false)))
      .subscribe({
        next: created => {
          this.store.upsert(created);
          void this.router.navigate(['/requests', created.id]);
        },
        error: e => this.error.set(e.error?.message ?? 'Création impossible.'),
      });
  }
}
