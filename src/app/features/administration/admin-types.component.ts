// Administration des catégories : les routes et endpoints sont protégés par ADMIN.
//
// Cas d'utilisation PROMISE ici :
// - await this.confirm.ask(...) : on ATTEND la réponse de l'utilisateur
//   (boîte de dialogue partagée) au lieu du confirm() natif bloquant.
// - await firstValueFrom(observable) : pont Observable → Promise. Pratique pour
//   un appel HTTP unique dans un code async/await avec try/catch.
// Et cas OBSERVABLE : invalidateTypes() rafraîchit le cache partagé des formulaires.
import { Component, OnInit, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { firstValueFrom } from 'rxjs';
import { RequestService } from '../../core/services/request.service';
import { RequestType } from '../../core/models';
import { ConfirmService } from '../../shared/components/confirm-dialog/confirm.service';
import { PageHeaderComponent } from '../../shared/components/page-header/page-header.component';
import { EmptyStateComponent } from '../../shared/components/empty-state/empty-state.component';
import { TruncatePipe } from '../../shared/pipes/truncate.pipe';

@Component({
  imports: [ReactiveFormsModule, PageHeaderComponent, EmptyStateComponent, TruncatePipe],
  template: `
    <app-page-header kicker="ADMINISTRATION" title="Types de demandes" subtitle="Gérez les catégories proposées aux étudiants." />

    <section class="panel form-panel">
      <form [formGroup]="form" (ngSubmit)="create()">
        <label for="type-name">Nom du type *</label>
        <input id="type-name" formControlName="name" placeholder="Ex. Certificat de réussite" />
        <label for="type-desc">Description</label>
        <textarea id="type-desc" formControlName="description" rows="3"></textarea>
        <button class="primary" [disabled]="form.invalid || busy()">Ajouter</button>
      </form>
    </section>

    <section class="panel type-list">
      <h2>Catégories existantes</h2>
      @for (t of types(); track t.id) {
        <div>
          <span>
            <b>{{ t.name }}</b>
            <small>{{ t.description | truncate: 90 }}</small>
          </span>
          <button type="button" [disabled]="busy()" (click)="remove(t)">Supprimer</button>
        </div>
      } @empty {
        <app-empty-state message="Aucune catégorie." />
      }
    </section>

    @if (message()) {
      <p class="success" role="status">{{ message() }}</p>
    }
    @if (error()) {
      <p class="error" role="alert">{{ error() }}</p>
    }
  `,
})
export class AdminTypesComponent implements OnInit {
  private service = inject(RequestService);
  private confirm = inject(ConfirmService);
  private fb = inject(FormBuilder);

  protected readonly types = signal<RequestType[]>([]);
  protected readonly message = signal('');
  protected readonly error = signal('');
  protected readonly busy = signal(false);
  protected readonly form = this.fb.nonNullable.group({ name: ['', Validators.required], description: [''] });

  ngOnInit(): void {
    this.service.types().subscribe({
      next: v => this.types.set(v),
      error: () => this.error.set('Chargement impossible.'),
    });
  }

  async create(): Promise<void> {
    if (this.form.invalid) return;
    this.busy.set(true);
    this.error.set('');
    try {
      const created = await firstValueFrom(this.service.createType(this.form.getRawValue()));
      this.types.update(list => [...list, created]);
      this.service.invalidateTypes();
      this.form.reset();
      this.message.set('Type créé.');
    } catch (e: any) {
      this.error.set(e?.error?.message ?? 'Création impossible.');
    } finally {
      this.busy.set(false);
    }
  }

  async remove(t: RequestType): Promise<void> {
    const ok = await this.confirm.ask(`Supprimer le type « ${t.name} » ? Cette action est définitive.`, {
      title: 'Supprimer un type',
      confirmLabel: 'Supprimer',
      danger: true,
    });
    if (!ok) return;

    this.busy.set(true);
    this.error.set('');
    try {
      await firstValueFrom(this.service.deleteType(t.id));
      this.types.update(list => list.filter(x => x.id !== t.id));
      this.service.invalidateTypes();
      this.message.set('Type supprimé.');
    } catch (e: any) {
      this.error.set(e?.error?.message ?? 'Suppression impossible.');
    } finally {
      this.busy.set(false);
    }
  }
}
