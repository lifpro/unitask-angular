// Layout principal des espaces authentifiés. Assemble la barre latérale, l'en-tête
// et la boîte de confirmation partagée (une seule instance pour toute l'application).
import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { SidebarComponent } from './sidebar/sidebar.component';
import { HeaderComponent } from './header/header.component';
import { ConfirmDialogComponent } from '../shared/components/confirm-dialog/confirm-dialog.component';

@Component({
  imports: [RouterOutlet, SidebarComponent, HeaderComponent, ConfirmDialogComponent],
  template: `
    <div class="shell">
      <app-sidebar />
      <main>
        <app-header />
        <section class="content"><router-outlet /></section>
      </main>
    </div>
    <app-confirm-dialog />
  `,
})
export class LayoutComponent {}
