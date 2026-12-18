// CAS D'UTILISATION DIRECTIVE STRUCTURELLE :
// <section *appHasRole="['ADMIN', 'AGENT']"> ... </section>
// Le bloc n'est créé dans la page que si l'utilisateur a l'un des rôles.
//
// Une directive structurelle reçoit le « moule » du bloc (TemplateRef) et
// l'endroit où le poser (ViewContainerRef). Elle décide de l'afficher ou non.
// Grâce à effect(), elle réagit toute seule si l'utilisateur change.
//
// RAPPEL SÉCURITÉ : c'est du CONFORT d'affichage, pas une protection.
// Spring Security doit refuser l'action (403) même si le bouton était visible.
// Analogie : l'ouvreur du cinéma vous montre la bonne salle ; c'est le contrôle
// à l'entrée de la salle qui vous empêche vraiment de voir un autre film.
import { Directive, TemplateRef, ViewContainerRef, effect, inject, input } from '@angular/core';
import { Role } from '../../core/models';
import { AuthService } from '../../core/services/auth.service';

@Directive({ selector: '[appHasRole]' })
export class HasRoleDirective {
  private auth = inject(AuthService);
  private template = inject(TemplateRef<unknown>);
  private container = inject(ViewContainerRef);
  private shown = false;

  readonly appHasRole = input.required<Role[]>();

  constructor() {
    effect(() => {
      const allowed = this.auth.hasRole(this.appHasRole());
      if (allowed && !this.shown) {
        this.container.createEmbeddedView(this.template);
        this.shown = true;
      } else if (!allowed && this.shown) {
        this.container.clear();
        this.shown = false;
      }
    });
  }
}
