// Routes lazy-loadées : chaque fonctionnalité est chargée à la demande.
import { Routes } from '@angular/router';
import { authGuard, roleGuard } from './core/guards/auth.guard';
export const routes: Routes = [
 { path: 'login', loadComponent: () => import('./features/auth/auth.pages').then(m => m.LoginComponent) },
 { path: 'register', loadComponent: () => import('./features/auth/auth.pages').then(m => m.RegisterComponent) },
 { path: '', canActivate: [authGuard], loadComponent: () => import('./layout/layout.component').then(m => m.LayoutComponent), children: [
  { path: '', pathMatch: 'full', redirectTo: 'dashboard' },
  { path: 'dashboard', loadComponent: () => import('./features/dashboard/dashboard.component').then(m => m.DashboardComponent) },
  { path: 'requests', loadComponent: () => import('./features/requests/requests.component').then(m => m.RequestsComponent) },
  { path: 'requests/new', loadComponent: () => import('./features/requests/request-form.component').then(m => m.RequestFormComponent) },
  { path: 'requests/:id', loadComponent: () => import('./features/requests/request-detail.component').then(m => m.RequestDetailComponent) },
  { path: 'admin/types', canActivate: [roleGuard], data: { roles: ['ADMIN'] }, loadComponent: () => import('./features/administration/admin-types.component').then(m => m.AdminTypesComponent) }
 ] },
 { path: '**', redirectTo: '' }
];
