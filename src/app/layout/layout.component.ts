// Layout principal des espaces authentifiés. Assemble la barre latérale et l'en-tête.
import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { SidebarComponent } from './sidebar/sidebar.component';
import { HeaderComponent } from './header/header.component';
@Component({ standalone: true, imports: [RouterOutlet, SidebarComponent, HeaderComponent], template: `<div class="shell"><app-sidebar /><main><app-header /><section class="content"><router-outlet /></section></main></div>` })
export class LayoutComponent {}
