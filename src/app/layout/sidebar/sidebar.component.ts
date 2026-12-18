// Navigation latérale. Le lien d'administration utilise la directive
// structurelle *appHasRole (confort d'affichage ; la route a aussi un roleGuard,
// et l'API vérifie le rôle à chaque appel).
// La déconnexion passe par ConfirmService (Promise) avant d'agir.
import { Component, computed, inject } from '@angular/core';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { HasRoleDirective } from '../../shared/directives/has-role.directive';
import { ConfirmService } from '../../shared/components/confirm-dialog/confirm.service';

@Component({
  selector: 'app-sidebar',
  imports: [RouterLink, RouterLinkActive, HasRoleDirective],
  template: `
    <aside>
      <a class="brand" routerLink="/dashboard">◈ UniTask</a>
      <p class="nav-label">ESPACE DE TRAVAIL</p>
      <a routerLink="/dashboard" routerLinkActive="active">▦ Tableau de bord</a>
      <a routerLink="/requests" routerLinkActive="active" [routerLinkActiveOptions]="{ exact: true }">▤ Mes demandes</a>
      <a routerLink="/requests/new" routerLinkActive="active">＋ Nouvelle demande</a>
      <ng-container *appHasRole="['ADMIN']">
        <p class="nav-label">ADMINISTRATION</p>
        <a routerLink="/admin/types" routerLinkActive="active">⚙ Types de demandes</a>
      </ng-container>
      <div class="profile">
        <b>{{ name() }}</b>
        <small>{{ auth.user()?.role }}</small>
        <button type="button" (click)="logout()">Se déconnecter ↗</button>
      </div>
    </aside>
  `,
})
export class SidebarComponent {
  protected readonly auth = inject(AuthService);
  private router = inject(Router);
  private confirm = inject(ConfirmService);
  protected readonly name = computed(() => {
    const u = this.auth.user();
    return u ? `${u.firstName} ${u.lastName}` : '';
  });

  async logout(): Promise<void> {
    if (!(await this.confirm.ask('Voulez-vous vraiment vous déconnecter ?', { confirmLabel: 'Se déconnecter' }))) return;
    this.auth.logout();
    await this.router.navigate(['/login']); // navigate() renvoie aussi une Promise
  }
}
