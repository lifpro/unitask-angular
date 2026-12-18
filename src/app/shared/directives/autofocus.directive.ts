// CAS D'UTILISATION DIRECTIVE D'ATTRIBUT (la plus simple) :
// <input appAutofocus> place le curseur dans le champ à l'affichage.
// Analogie : le serveur qui vous tend directement le menu en arrivant à table.
//
// afterNextRender : on attend que l'élément soit vraiment dans la page avant
// d'appeler focus() (et ce code ne s'exécute jamais côté serveur).
import { Directive, ElementRef, afterNextRender, inject } from '@angular/core';

@Directive({ selector: '[appAutofocus]' })
export class AutofocusDirective {
  constructor() {
    const el = inject<ElementRef<HTMLElement>>(ElementRef);
    afterNextRender(() => el.nativeElement.focus());
  }
}
