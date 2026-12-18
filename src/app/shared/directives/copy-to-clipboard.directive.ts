// CAS D'UTILISATION DIRECTIVE + PROMISE :
// <button [appCopy]="r.reference" (copied)="...">Copier</button>
//
// navigator.clipboard.writeText() renvoie une PROMISE : un seul résultat,
// plus tard (réussi ou échoué). On l'attend avec async/await.
// Analogie : le ticket de pressing. On vous rendra UNE chemise, une seule fois.
//
// La directive ajoute un comportement à n'importe quel élément, sans toucher à son HTML :
// @HostListener-like via host: { '(click)': ... } et attributs ARIA via host binding.
import { Directive, input, output, signal } from '@angular/core';

@Directive({
  selector: '[appCopy]',
  host: {
    '(click)': 'copy()',
    '[attr.aria-label]': 'done() ? "Copié" : "Copier dans le presse-papiers"',
    '[class.copied]': 'done()',
  },
})
export class CopyToClipboardDirective {
  /** Texte à copier. */
  readonly appCopy = input.required<string>();
  /** Émis avec true si la copie a réussi, false sinon. */
  readonly copied = output<boolean>();
  protected readonly done = signal(false);

  async copy(): Promise<void> {
    try {
      await navigator.clipboard.writeText(this.appCopy());
      this.done.set(true);
      this.copied.emit(true);
      setTimeout(() => this.done.set(false), 2000);
    } catch {
      // Navigateur ancien, page non sécurisée (http) ou permission refusée.
      this.copied.emit(false);
    }
  }
}
