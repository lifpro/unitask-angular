// Les guards contrôlent la navigation côté client, mais ne remplacent JAMAIS
// l'autorisation côté Spring Security. Chaque endpoint doit revérifier les rôles.
import {inject} from '@angular/core'; import {CanActivateFn,Router} from '@angular/router'; import {AuthService} from '../services/auth.service';
export const authGuard:CanActivateFn=()=>{const a=inject(AuthService);return a.authenticated()?true:inject(Router).createUrlTree(['/login']);};
export const roleGuard:CanActivateFn=(route)=>{const a=inject(AuthService),r=inject(Router);return a.hasRole((route.data['roles'] as string[])??[])?true:r.createUrlTree(['/dashboard']);};