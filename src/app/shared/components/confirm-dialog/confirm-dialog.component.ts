// COMPOSANT PARTAGÉ GLOBAL : posé une seule fois dans le layout,
// il affiche la question demandée par ConfirmService (voir ce fichier).
// Accessibilité : role="alertdialog", titre relié par aria-labelledby,
// focus automatique sur « Annuler » (directive appAutofocus), touche Échap.
import { Component, inject } from '@angular/core';
import { ConfirmService } from './confirm.service';
import { AutofocusDirective } from '../../directives/autofocus.directive';

@Component({
  selector: 'app-confirm-dialog',
  imports: [AutofocusDirective],
  host: { '(document:keydown.escape)': 'service.answer(false)' },
  template: `
    @if (service.pending(); as q) {
      <div class="dialog-backdrop" (click)="service.answer(false)"></div>
      <div class="dialog" role="alertdialog" aria-modal="true" aria-labelledby="confirm-title">
        <h2 id="confirm-title">{{ q.title }}</h2>
        <p>{{ q.message }}</p>
        <div class="actions">
          <button type="button" class="ghost" appAutofocus (click)="service.answer(false)">Annuler</button>
          <button type="button" class="primary" [class.danger]="q.danger" (click)="service.answer(true)">
            {{ q.confirmLabel }}
          </button>
        </div>
      </div>
    }
  `,
  styles: `
    .dialog-backdrop { position: fixed; inset: 0; background: #0f2a4766; z-index: 50; }
    .dialog {
      position: fixed; z-index: 51; top: 50%; left: 50%; transform: translate(-50%, -50%);
      width: min(420px, 92vw); background: #fff; border-radius: 10px; padding: 22px;
      box-shadow: 0 20px 50px #0f2a4740;
    }
    h2 { font: 700 16px Manrope, sans-serif; margin: 0 0 8px; }
    p { color: #596a7d; font-size: 13px; line-height: 1.6; }
    .actions { display: flex; justify-content: flex-end; gap: 10px; margin-top: 18px; }
    .ghost { border: 1px solid #dce4ec; background: #fff; border-radius: 6px; padding: 10px 14px; cursor: pointer; }
    .danger { background: #b13f4c; }
  `,
})
export class ConfirmDialogComponent {
  protected readonly service = inject(ConfirmService);
}
