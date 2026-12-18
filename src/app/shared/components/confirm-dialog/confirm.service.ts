// CAS D'UTILISATION PROMISE : une boîte de confirmation qu'on peut « attendre ».
//
//   if (await this.confirm.ask('Supprimer ce type ?')) { ... }
//
// ask() crée une Promise et garde sa fonction resolve() dans un signal.
// Le composant ConfirmDialog affiche la question ; quand l'utilisateur clique,
// il appelle answer(true|false), ce qui résout la Promise : le code qui
// attendait (await) reprend avec la réponse.
//
// Pourquoi une Promise et pas un Observable ? Une question = UNE réponse,
// une seule fois. C'est exactement le contrat d'une Promise.
// Analogie : le ticket de pressing. Un ticket, une chemise, une fois.
import { Injectable, signal } from '@angular/core';

export interface ConfirmRequest {
  title: string;
  message: string;
  confirmLabel: string;
  danger: boolean;
}

interface PendingConfirm extends ConfirmRequest {
  resolve: (answer: boolean) => void;
}

@Injectable({ providedIn: 'root' })
export class ConfirmService {
  private readonly _pending = signal<PendingConfirm | null>(null);
  /** Question en cours d'affichage (null = boîte fermée). */
  readonly pending = this._pending.asReadonly();

  ask(message: string, options: Partial<Omit<ConfirmRequest, 'message'>> = {}): Promise<boolean> {
    // Une seule question à la fois : la précédente est considérée comme refusée.
    this._pending()?.resolve(false);
    return new Promise<boolean>(resolve => {
      this._pending.set({
        title: options.title ?? 'Confirmation',
        message,
        confirmLabel: options.confirmLabel ?? 'Confirmer',
        danger: options.danger ?? false,
        resolve,
      });
    });
  }

  answer(value: boolean): void {
    const current = this._pending();
    if (!current) return;
    this._pending.set(null);
    current.resolve(value);
  }
}
